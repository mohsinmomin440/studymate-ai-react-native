# AI Functions

All AI runs in Supabase Edge Functions with Gemini. The secret `GEMINI_MODEL` chooses the first model (now `gemini-3.5-flash-lite`). If it fails or takes more than 12 seconds, other models are tried.

| Function | Status |
|---|---|
| `summarize-document` | Exists |
| `document-question-answering` | Exists |
| `generate-flashcards` | Exists |
| `generate-study-plan` | Exists |
| `ai-chat` | Exists |
| `extract-pdf-text` | Exists (no AI, only reads the PDF) |
| `read-photo` | Exists |

## Calling a function

```js
// src/api/ai.js, without the error messages
async function callFunction(name, body) {
  const { data, error } = await supabase.functions.invoke(name, { body });
  if (error) throw error;
  return data.data;
}
```

The login token is added automatically. A successful reply looks like `{ "ok": true, "data": { ... } }`.

## Existing functions

### summarize-document
- **Send:** `{ documentId }`
- **Get:** `{ summary, keyPoints }`
- Also prepares the note for questions. The note needs at least 20 letters of text.

### document-question-answering
- **Send:** `{ documentId, question }`
- **Get:** `{ answer, citations, groundedInDocument }`
- `groundedInDocument: false` means the note does not contain the answer.

### generate-flashcards
- **Send:** `{ topic, sourceText, count }`. Count is 3 to 25, source text up to 12,000 letters
- **Get:** `{ cards: [{ front, back }] }`

### generate-study-plan
- **Send:** `{ dailyHours, horizon, dailyGoal, subjects, weakSubjects, pendingTasks, upcomingExams }`
- **Get:** `{ title, blocks }`

### extract-pdf-text
- **Send:** `{ documentId }`
- **Get:** `{ textLength }`
- Reads the PDF from Storage and saves its text in `documents.extracted_text`. The Flutter app did this on the phone, but React Native has no simple tool for it.
- Reads the first 60,000 letters. The other functions do not use more.
- Works as the student, so RLS allows only their own files. It does not count in the AI limits.
- Errors: `no_pdf_text` for a scanned PDF, `bad_pdf` for a damaged or locked PDF. The app then removes the file.

### read-photo
- **Send:** `{ image, mimeType, goal }`. `image` is base64, at most 8,000,000 letters (about 6 MB)
- **Get:** goal `note`: `{ title, text }`. Goal `chapters`: `{ chapters }`, a list of names
- The photo is not saved. It counts in the AI limits.
- Errors: `no_photo_text` and `no_chapters` (422) when nothing was found, `bad_photo` (400) for another file type.

### ai-chat
- **Send:** `{ conversationId, message }`. Without `conversationId` it starts a new chat
- **Get:** `{ conversationId, reply, followUps }`
- Sends the last 10 messages to Gemini so it remembers the chat, then saves both messages.
- Nothing is saved when the AI fails, so there are no empty chats.
- Error: `chat_not_found` (404) for a deleted chat or a chat of another student.

## Limits

| Who | Limit |
|---|---|
| Logged-in student | 60 requests an hour |
| Guest | 10 requests a day |
| All users together | 1200 requests a day |

Both apps share these limits. Over the limit, the server returns error 429 with a message the app can show.

## Errors

| Code | Meaning | App shows |
|---|---|---|
| 400 | Not enough text | "This note has too little text." |
| 401 | Login expired | Login screen |
| 403 | Not your note | "Note not found." |
| 429 | Limit reached | Message from the server |
| 422 | The PDF has no text, is damaged or is locked | Message from the server |
| 500 | AI failed | "AI could not answer. Try again." |
