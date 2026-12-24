import { createClient } from "jsr:@supabase/supabase-js@2";
import { getDocumentProxy } from "npm:unpdf@3.1.0";
import { corsHeaders, errorResponse, jsonResponse } from "../_shared/cors.ts";
import { HttpError } from "../_shared/errors.ts";
import { assertNonEmptyString } from "../_shared/validation.ts";

// The AI functions read at most about 57,000 letters of a note,
// so reading more of a long PDF would only waste time.
const MAX_LETTERS = 60000;
const MIN_LETTERS = 20;

// Reads the text of an uploaded PDF and saves it in documents.extracted_text.
// It does not use AI, so it does not count in the AI limits.
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return errorResponse("method_not_allowed", "POST required.", 405);
  }

  try {
    // This client works as the student, so RLS allows only their own notes and files.
    const client = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      {
        global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
        auth: { persistSession: false, autoRefreshToken: false },
      },
    );
    const { data: login } = await client.auth.getUser();
    if (!login.user) throw new HttpError(401, "unauthorized", "Please log in again.");

    const body = await req.json().catch(() => ({}));
    const documentId = assertNonEmptyString(body.documentId, "documentId", 64);

    const { data: doc } = await client
      .from("documents")
      .select("id, storage_path")
      .eq("id", documentId)
      .maybeSingle();
    if (!doc?.storage_path) throw new HttpError(403, "forbidden", "Note not found.");

    const { data: file, error: fileError } = await client.storage
      .from("documents")
      .download(doc.storage_path);
    if (fileError) throw new HttpError(500, "download_failed", "The PDF could not be opened.");

    const text = await readPdf(new Uint8Array(await file.arrayBuffer()));
    if (text.length < MIN_LETTERS) {
      throw new HttpError(
        422,
        "no_pdf_text",
        "This PDF has no readable text. Scanned PDFs are not supported.",
      );
    }

    const { error: saveError } = await client
      .from("documents")
      .update({ extracted_text: text })
      .eq("id", doc.id);
    if (saveError) throw new HttpError(500, "save_failed", "The PDF text could not be saved.");

    return jsonResponse({ ok: true, data: { textLength: text.length } });
  } catch (err) {
    if (err instanceof HttpError) {
      return errorResponse(err.code, err.message, err.status);
    }
    return errorResponse("internal_error", "Reading the PDF failed.", 500);
  }
});

async function readPdf(bytes: Uint8Array): Promise<string> {
  let pdf;
  try {
    pdf = await getDocumentProxy(bytes);
  } catch {
    // Damaged, locked with a password, or not a PDF at all.
    throw new HttpError(422, "bad_pdf", "This PDF is damaged or locked with a password.");
  }

  let text = "";
  for (let number = 1; number <= pdf.numPages && text.length < MAX_LETTERS; number++) {
    const page = await pdf.getPage(number);
    const { items } = await page.getTextContent();
    for (const item of items) {
      if ("str" in item) text += item.str + (item.hasEOL ? "\n" : "");
    }
    text += "\n\n";
  }
  // PostgreSQL cannot save the NUL character, and some PDFs contain it.
  return text.replaceAll("\u0000", "").trim().slice(0, MAX_LETTERS);
}
