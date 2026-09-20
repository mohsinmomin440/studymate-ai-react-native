import { corsHeaders, errorResponse, jsonResponse } from "../_shared/cors.ts";
import {
  HttpError,
  logAiUsage,
  requireAuthenticatedAiUser,
  runInBackground,
} from "../_shared/auth.ts";
import { generateStructuredJson } from "../_shared/gemini.ts";
import { assertNonEmptyString, assertStringArray } from "../_shared/validation.ts";

// About 6 MB. The app has the same limit.
const MAX_IMAGE_LETTERS = 8_000_000;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];

interface PhotoResult {
  title: string;
  text: string;
  chapters: string[];
}

// What to read for each goal. The photo is not saved.
const GOALS = {
  note: {
    instruction:
      "Copy all readable text from this photo of a study page, handwritten or printed. " +
      "Keep the order, headings and lists. Do not add, explain or summarize anything. " +
      "Also give a short title of at most 8 words. If there is no readable text, return an empty text.",
    schema: {
      type: "OBJECT",
      properties: { title: { type: "STRING" }, text: { type: "STRING" } },
      required: ["title", "text"],
    },
    maxOutputTokens: 4000,
  },
  chapters: {
    instruction:
      "This is a photo of a college syllabus. List the names of its units or chapters in order. " +
      "Give only the name, without the unit number, hours, marks or small topics. " +
      "If it is not a syllabus or table of contents, return an empty list.",
    schema: {
      type: "OBJECT",
      properties: { chapters: { type: "ARRAY", items: { type: "STRING" } } },
      required: ["chapters"],
    },
    maxOutputTokens: 1000,
  },
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return errorResponse("method_not_allowed", "POST required.", 405);
  }

  try {
    const auth = await requireAuthenticatedAiUser(req, "read-photo");
    const body = await req.json().catch(() => ({}));

    if (body.goal !== "note" && body.goal !== "chapters") {
      throw new HttpError(400, "validation_error", "goal must be note or chapters.");
    }
    if (!IMAGE_TYPES.includes(body.mimeType)) {
      throw new HttpError(400, "bad_photo", "Choose a JPG, PNG or WebP photo.");
    }
    const image = assertNonEmptyString(body.image, "image", MAX_IMAGE_LETTERS);
    const goal = GOALS[body.goal as keyof typeof GOALS];

    const result = await generateStructuredJson<PhotoResult>({
      systemInstruction: goal.instruction,
      userPrompt: "Read this photo.",
      image: { mimeType: body.mimeType, data: image },
      temperature: 0,
      maxOutputTokens: goal.maxOutputTokens,
      responseSchema: goal.schema,
      validator: (raw) => {
        const obj = raw as Record<string, unknown>;
        return {
          title: typeof obj?.title === "string" ? obj.title.trim().slice(0, 200) : "",
          // PostgreSQL cannot save the NUL character.
          text: typeof obj?.text === "string" ? obj.text.replaceAll("\u0000", "").trim() : "",
          chapters: assertStringArray(obj?.chapters, 40, 180), // 180 is the limit of chapters.title
        };
      },
    });

    // Also log a photo without text, because it used the AI too.
    runInBackground(
      logAiUsage(auth.adminClient, {
        userId: auth.userId,
        featureName: "read-photo",
        modelName: result.model,
        promptTokens: result.promptTokens,
        completionTokens: result.completionTokens,
        totalTokens: result.totalTokens,
        status: "success",
        latencyMs: result.latencyMs,
      }),
    );

    const { title, text, chapters } = result.data;
    if (body.goal === "chapters") {
      if (chapters.length === 0) {
        throw new HttpError(422, "no_chapters", "No chapters found in this photo. Try a clear photo of the syllabus.");
      }
      return jsonResponse({ ok: true, data: { chapters } });
    }
    if (!text) {
      throw new HttpError(422, "no_photo_text", "No text found in this photo. Try again in good light.");
    }
    return jsonResponse({ ok: true, data: { title: title || "Photo note", text } });
  } catch (err) {
    if (err instanceof HttpError) {
      return errorResponse(err.code, err.message, err.status);
    }
    return errorResponse("internal_error", "Reading the photo failed.", 500);
  }
});
