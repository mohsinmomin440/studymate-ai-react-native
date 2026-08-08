# Architecture

## Overview

```mermaid
flowchart TD
    U[Student] --> S[Screens<br/>src/app/]
    S --> C[UI parts<br/>src/components/]
    S --> A[API functions<br/>src/api/]
    A --> L[Supabase client<br/>src/lib/supabase.js]
    L --> AU[Supabase Auth]
    L --> DB[(PostgreSQL<br/>with RLS)]
    L --> ST[Storage<br/>PDFs, photos]
    L --> EF[Edge Functions]
    EF --> DB
    EF --> G[Gemini AI]
```

The app has three layers:

1. **Screen:** shows data and handles taps.
2. **API function:** one small function for each database or AI call.
3. **Supabase:** stores the data, checks the login and talks to Gemini.

There is no separate server to run. Supabase is the backend.

## Reading data

Example: opening the Tasks screen.

1. `tasks.jsx` asks TanStack Query for `['tasks']`.
2. The query calls `getTasks()` in `src/api/tasks.js`.
3. Supabase returns only this student's rows, because of RLS.
4. TanStack Query keeps the result and the screen shows it.

```js
// src/api/tasks.js
export async function getTasks() {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .is('deleted_at', null)
    .order('due_at');
  if (error) throw error;
  return data;
}

// src/app/(tabs)/tasks.jsx
const { data: tasks, isLoading, error } = useQuery({
  queryKey: ['tasks'],
  queryFn: getTasks,
});
```

## Saving data

1. The screen calls a mutation, for example `addTask`.
2. The app waits for Supabase to confirm.
3. On success the `['tasks']` query is refreshed.
4. On failure the student sees a message, and nothing is shown as saved.

## AI request

```mermaid
sequenceDiagram
    participant App
    participant Edge as Edge Function
    participant DB as Database
    participant AI as Gemini
    App->>Edge: Request with login token
    Edge->>Edge: Check login and AI limit
    Edge->>DB: Read the note
    Edge->>AI: Prompt with the note text
    AI-->>Edge: Answer as JSON
    Edge->>DB: Save usage log
    Edge-->>App: Answer
```

The Gemini key stays on the server. If someone opens the APK, the key is not inside it.

## Questions on a note (RAG)

RAG means Retrieval Augmented Generation: find the right text first, then let the AI answer from it.

1. The note is cut into chunks of about 1100 characters.
2. Each chunk becomes a list of 768 numbers (an embedding) and is saved in `document_chunks`.
3. The question becomes an embedding too.
4. `match_document_chunks` finds the 5 closest chunks.
5. Gemini answers using only those chunks. If the answer is not there, it says so.

## Login flow

```mermaid
flowchart LR
    O[App opens] --> Q{Saved login?}
    Q -- Yes --> H[Home]
    Q -- No --> L[Login screen]
    L --> T[Supabase Auth]
    T --> P[Trigger creates profile]
    P --> H
```

`src/app/_layout.jsx` checks the session and sends the student to Login or Home.

## Where state lives

| Data | Place |
|---|---|
| Tasks, notes, subjects and other saved data | TanStack Query. The main lists also have a copy on the phone (`src/lib/savedLists.js`), deleted at logout |
| Login session | React Context, saved on the phone by Supabase |
| Focus timer | React Context, saved on the phone in AsyncStorage |
| Dark mode, fingerprint setting | AsyncStorage |
| Form text, open sheet | `useState` in the screen |

## Main decisions

| Decision | Reason |
|---|---|
| Expo | No Android Studio needed for daily work, easy APK build |
| JavaScript | Less code and easier to explain |
| Supabase, not Firebase | SQL tables, and the existing backend is reused |
| AI on the server | Key is safe and limits can be enforced |
| No saving without internet | Keeps the app small. The last data can still be read |
