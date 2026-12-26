# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

StudyMate AI, a BCA Sem-6 college project. React Native + Expo app in **JavaScript** (`.jsx` / `.js`, no TypeScript in the app) on an existing Supabase project. The older Flutter version is in `../studymateai-flutter`. Read it for reference; do not change it.

## Commands

```powershell
npx expo start            # dev server (add --clear after changing .env)
npm run web               # run in a browser, the quickest way to check a screen
npx expo lint
npx expo-doctor
npm test                  # unit tests (Node's built-in runner, no Jest)
node --test --test-name-pattern="streak" tests/stats.test.js   # one test, by name
npx expo export --platform android                             # check the Android bundle, output in dist/
npx eas-cli build --platform android --profile preview         # APK, built on Expo's servers
```

Google/GitHub login does not work in Expo Go, and reminders must be tested in the APK.

Lint and `npm test` do not cover `supabase/functions/`. Check those files by hand before a deploy.

Before each APK build, raise `android.versionCode` in `app.json`. EAS reads `.easignore` instead of `.gitignore`, so add new ignored files to both. Only `.env` differs: the build needs it.

## Architecture

Screen (`src/app/`) -> hook in `src/lib/queries.js` or `useQuery` -> function in `src/api/` -> Supabase. There is no other server. More detail is in `docs/ARCHITECTURE.md`, `docs/DATABASE.md` and `docs/AI_FUNCTIONS.md`.

- **Imports:** use `@/` for `src/`, for example `@/components/ui/Button`. It is set in `jsconfig.json`.
- **Login guard:** `src/app/_layout.jsx` lists every screen inside a `Stack.Protected` group (before or after login). Add each new screen there too, or it has no guard. Names there include the folder, like `(study)/exams`, but the address stays `/exams`. It also sets the provider order: Query, Settings, Session, Focus.
- **Lists:** shared lists use the hooks in `src/lib/queries.js` (`useTasks`, `useSubjects`...). Saves and deletes use `useSave(action, keys, onDone)`, which refreshes the listed query keys. Include every list that shows the changed data. Nothing is shown as saved before Supabase confirms.
- **User change:** `src/context/session.jsx` clears the whole query cache when the user id changes. A guest who saves the account keeps the same id and data.
- **Errors:** `src/api/` functions throw. `friendlyError` in `src/lib/errors.js` turns error codes into text for the student, so add new codes there. `QueryState` shows loading, error and retry.
- **Theme:** components get colors from `useTheme()` and styles from `makeStyles()` in `src/context/settings.jsx`. Import only `space`, `radius`, `shadow`, `fonts` and the tab bar sizes straight from `src/lib/theme.js`. Colors imported from there break dark mode.
- **Pure logic:** the files in `src/lib/study/` (one per topic) and `src/lib/loginUrl.js` must not import React Native or Supabase, because `npm test` runs them in plain Node. For the same reason they import each other as `./dates.js`, not with `@/`. Each has its own test file in `tests/`.
- **Readiness:** the score and the next step on Home come from `src/lib/study/readiness.js`. If its formula changes, also change `docs/FEATURES.md` and `docs/VIVA.md`.
- **Focus timer:** it lives in `src/context/focus.jsx`, not in the Focus screen. It stores an end time, not a countdown, and keeps unsaved sessions in AsyncStorage until the database accepts them.
- **Reminders:** they are only on the phone. `src/components/reminders/Reminders.jsx` replaces all of them when tasks or exams change.
- **Browser versions:** `reminders.web.js` and `DateField.web.jsx` replace the phone versions in a browser. Keep the same exports in both files.
- **Tabs:** go back to a tab from another screen with `router.dismissTo`. `router.navigate` opened a second copy of all tabs.
- **AI:** the app calls Edge Functions through `callFunction` in `src/api/ai.js`. Gemini functions start with `requireAuthenticatedAiUser` (login and AI limits), call `generateStructuredJson` and log with `logAiUsage`, all in `supabase/functions/_shared/`. The limits count the rows that `logAiUsage` writes, so a function that does not log has no limit. Every function has `verify_jwt: false` in `supabase/config.jsonc`, so its own code must check the login. Replies are `{ ok, data }` or `{ error: { code, message } }`. The app shows messages below status 500 to the student.
- **Questions on a note:** `summarize-document` also makes the `document_chunks` that questions need. Editing a note's text deletes its chunks.

## Rules

- Keep code simple enough for the student to explain in a viva. No extra layers or clever abstractions.
- Follow `docs/PROJECT_STRUCTURE.md`: screens in `src/app/`, UI parts in `src/components/`, Supabase and AI calls in `src/api/`, shared state in `src/context/`, pure logic in `src/lib/study/`. A component goes in the folder of its feature, or in `src/components/ui/` when many features use it.
- Screens never call `supabase` directly. They use functions from `src/api/` through TanStack Query.
- Colors, fonts and spacing are defined only in `src/lib/theme.js`. Follow `docs/UI_DESIGN.md`.
- App text, code comments and every `.md` file are in English only. Chat with the student in romanized Gujarati mixed with English.
- Not in scope: quiz, study groups, XP/levels, subtasks.

## Expo

- Expo changes with every SDK. Check `https://docs.expo.dev/versions/v58.0.0/` before using an Expo API.
- Add packages with `npx expo install <name>`.
- Import icons one by one: `import Moon from 'lucide-react-native/icons/moon'`.
- Before saying a step is done: `npx expo lint`, `npx expo-doctor`, an Android export, and look at screenshots.

## Backend safety

- The live database is shared with the Flutter app. Ask the student before any migration push or function deploy.
- Use `npx supabase ... --remote` for the live project. Run `db push --remote --dry-run` first.
- `npx supabase functions deploy` always goes to the live project, also without `--remote`. Give the function name, because without one it deploys all of them.
- Deploy functions only from this folder. The Flutter folder has an old, slow `_shared/gemini.ts`. Do not run `supabase config push` there either: it could remove this app's login redirect URL.
- Never edit an applied migration. Add a new one.
- The Gemini key is a Supabase secret. Never put it in the app or in `.env`.
- `subjects`, `chapters`, `documents`, `document_chunks` and `document_summaries` use `owner_id`. The other tables use `user_id`.
- Always filter `deleted_at is null` on tables that have it (old soft-deleted rows exist). This app itself deletes rows for real.

## Workflow

Work through `TASKS.md` in order. Tick a task only after checking it in the running app.

After each step, and whenever something is blocked or decided, update `PROJECT_STATUS.md` (date, step table, problems, history).
