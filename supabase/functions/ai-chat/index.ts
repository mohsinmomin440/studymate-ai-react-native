import { corsHeaders, errorResponse, jsonResponse } from "../_shared/cors.ts";
import {
  HttpError,
  logAiUsage,
  requireAuthenticatedAiUser,
  runInBackground,
} from "../_shared/auth.ts";
import { generateStructuredJson } from "../_shared/gemini.ts";
import {
  assertNonEmptyString,
  assertOptionalString,
  assertStringArray,
} from "../_shared/validation.ts";

// Gemini does not remember old messages, so the last few are sent every time.
const HISTORY_COUNT = 10;
const HISTORY_LETTERS = 2000; // of each old message

// Answers a study doubt and saves both messages. Without a conversationId it starts a new chat.
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return errorResponse("method_not_allowed", "POST required.", 405);
  }

  try {
    const askedAt = new Date().toISOString();
    // userClient works as the student, so RLS allows only their own chats.
    const auth = await requireAuthenticatedAiUser(req, "ai-chat");
    const body = await req.json().catch(() => ({}));
    const message = assertNonEmptyString(body.message, "message", 2000);
    let conversationId = assertOptionalString(body.conversationId, 64);

    let history = "";
    if (conversationId) {
      const { data: chat } = await auth.userClient
        .from("ai_conversations")
        .select("id")
        .eq("id", conversationId)
        .maybeSingle();
      if (!chat) throw new HttpError(404, "chat_not_found", "This chat was not found.");

      const { data: oldMessages, error } = await auth.userClient
        .from("ai_messages")
        .select("sender, content")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: false })
        .limit(HISTORY_COUNT);
      if (error) throw new HttpError(500, "history_failed", error.message);

      history = oldMessages
        .reverse()
        .map((old) =>
          `${old.sender === "user" ? "Student" : "Guide"}: ${old.content.slice(0, HISTORY_LETTERS)}`
        )
        .join("\n\n");
    }

    const result = await generateStructuredJson<{ reply: string; followUps: string[] }>({
      systemInstruction:
        "You are a friendly study guide for college students. Explain in short, simple English with a small example. " +
        "Use at most 200 words. Write plain text without Markdown symbols; use new lines and '-' for lists. " +
        "If the question is not about studies, politely bring the student back to studying. " +
        "If you are not sure about a fact, say so. " +
        "Also give 2 short follow-up questions, each under 8 words, that the student could ask next.",
      userPrompt: `${history ? `Chat so far:\n${history}\n\n` : ""}Student: ${message}`,
      maxOutputTokens: 1600,
      responseSchema: {
        type: "OBJECT",
        properties: {
          reply: { type: "STRING" },
          followUps: { type: "ARRAY", items: { type: "STRING" } },
        },
        required: ["reply", "followUps"],
      },
      validator: (raw) => {
        const obj = raw as Record<string, unknown>;
        return {
          reply: assertNonEmptyString(obj?.reply, "reply", 8000),
          followUps: assertStringArray(obj?.followUps, 2, 80),
        };
      },
    });

    // Count the request even if saving the messages fails below.
    runInBackground(
      logAiUsage(auth.adminClient, {
        userId: auth.userId,
        featureName: "ai-chat",
        modelName: result.model,
        promptTokens: result.promptTokens,
        completionTokens: result.completionTokens,
        totalTokens: result.totalTokens,
        status: "success",
        latencyMs: result.latencyMs,
      }),
    );

    // The chat is created only after the AI answered, so a failure leaves no empty chat.
    if (conversationId) {
      // The database trigger sets the new updated_at. Old chats are sorted by it.
      await auth.userClient
        .from("ai_conversations")
        .update({ updated_at: askedAt })
        .eq("id", conversationId);
    } else {
      const { data: chat, error } = await auth.userClient
        .from("ai_conversations")
        .insert({ user_id: auth.userId, title: message.slice(0, 80) })
        .select("id")
        .single();
      if (error) throw new HttpError(500, "save_failed", error.message);
      conversationId = chat.id as string;
    }

    // Two different times keep the question before the answer.
    const { reply, followUps } = result.data;
    const row = { conversation_id: conversationId, user_id: auth.userId };
    const { error: saveError } = await auth.userClient.from("ai_messages").insert([
      { ...row, sender: "user", content: message, follow_ups: [], tokens_used: 0, created_at: askedAt },
      {
        ...row,
        sender: "assistant",
        content: reply,
        follow_ups: followUps,
        tokens_used: result.totalTokens,
        created_at: new Date().toISOString(),
      },
    ]);
    if (saveError) throw new HttpError(500, "save_failed", saveError.message);

    return jsonResponse({ ok: true, data: { conversationId, reply, followUps } });
  } catch (err) {
    if (err instanceof HttpError) {
      return errorResponse(err.code, err.message, err.status);
    }
    return errorResponse("internal_error", "The guide could not answer.", 500);
  }
});
