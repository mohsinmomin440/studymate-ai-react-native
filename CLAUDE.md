# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

StudyMate AI, a BCA Sem-6 college project. React Native + Expo app in **JavaScript** (`.jsx` / `.js`, no TypeScript in the app) on an existing Supabase project. The older Flutter version is in `../studymateai-flutter`. Read it for reference; do not change it.

## Commands

```powershell
npx expo start            # dev server (add --clear after changing .env)
npm run android           # the same, and open the app in Expo Go on the emulator
npm run web               # run in a browser, the quickest way to check a screen
npx expo lint
npx expo-doctor
npm test                  # unit tests (Node's built-in runner, no Jest)
node --test --test-name-pattern="streak" tests/stats.test.js   # one test, by name
npx expo export --platform android                             # check the Android bundle, output in dist/
npx eas-cli build --platform android --profile preview         # APK, built on Expo's servers
```

Google/GitHub login does not work in Expo Go, and reminders must be tested in the APK.

Lint and `npm test` do not cover `supabase/functions/`. Check those files by hand before a deploy. `supabase/functions/_tests/` has one Deno test, for `_shared/validation.ts`, but Deno is not installed on this computer.

Before each APK build, raise `android.versionCode` in `app.json`. EAS reads `.easignore` instead of `.gitignore`, so add new ignored files to both. Only `.env` differs: the build needs it.

## Architecture

Screen (`src/app/`) -> hook in `src/lib/queries.js` or `useQuery` -> function in `src/api/` -> Supabase. There is no other server. More detail is in `docs/ARCHITECTURE.md`, `docs/DATABASE.md` and `docs/AI_FUNCTIONS.md`.

- **Imports:** use `@/` for `src/`, for example `@/components/ui/Button`. It is set in `tsconfig.json`, although the app is JavaScript: Expo creates that file because of the `.ts` files in `supabase/functions/`, and then ignores `jsconfig.json`. Do not delete it. Keep `paths` the same in both files.
- **Login guard:** `src/app/_layout.jsx` lists every screen inside a `Stack.Protected` group (before or after login). Add each new screen there too, or it has no guard. Names there include the folder, like `(study)/exams`, but the address stays `/exams`. It also sets the provider order: Query, Settings, Session, Focus.
- **Lists:** shared lists use the hooks in `src/lib/queries.js` (`useTasks`, `useSubjects`...). Saves and deletes use `useSave(action, keys, onDone)`, which refreshes the listed query keys. Include every list that shows the changed data. A key also refreshes the longer keys that start with it: `cards` covers `['cards', id]` and `['cards', 'due']`. Nothing is shown as saved before Supabase confirms.
- **Copy on the phone:** `src/lib/savedLists.js` keeps the main lists in AsyncStorage, one copy for each user id, deleted at logout. Add the query key of a new shared list to `LISTS` there, or it is not kept. An old copy can miss a new column until the list is loaded again.
- **User change:** `src/context/session.jsx` clears the whole query cache when the user id changes. A guest who saves the account keeps the same id and data.
- **Errors:** `src/api/` functions throw. `friendlyError` in `src/lib/errors.js` turns error codes into text for the student, so add new codes there. `QueryState` shows loading, error and retry.
- **Theme:** components get colors from `useTheme()` and styles from `makeStyles()` in `src/context/settings.jsx`. Import only `space`, `radius`, `shadow`, `fonts` and the tab bar sizes straight from `src/lib/theme.js`. Colors imported from there break dark mode. A new install starts in dark mode, so check both looks. Text on `signalGradient` uses `onSignal` (dark), because white is hard to read on these blues.
- **Start animation:** `StartScreen` covers the app when it opens. An animation that runs once must wait for `useStarted()` from `src/context/start.jsx`, or nobody sees it. `Appear` (`index` sets the order) and `Shine` already do.
- **Press effect:** use `PressScale` for things that can be tapped. Its `style` is an object or a list, not a function like in `Pressable`.
- **Pure logic:** the files in `src/lib/study/` (one per topic), `src/lib/loginUrl.js` and `src/lib/validate.js` must not import React Native or Supabase, because `npm test` runs them in plain Node. For the same reason they import each other as `./dates.js`, not with `@/`. Each has its own test file in `tests/`.
- **Readiness:** the score and the next step on Home come from `src/lib/study/readiness.js`. If its formula changes, also change `docs/FEATURES.md` and `docs/VIVA.md`.
- **Focus timer:** it lives in `src/context/focus.jsx`, not in the Focus screen. It stores an end time, not a countdown, and keeps unsaved sessions in AsyncStorage until the database accepts them.
- **Reminders:** they are only on the phone. `src/components/reminders/Reminders.jsx` replaces all of them when tasks or exams change.
- **Browser versions:** `reminders.web.js` and `DateField.web.jsx` replace the phone versions in a browser. Keep the same exports in both files.
- **Tabs:** go back to a tab from another screen with `router.dismissTo`. `router.navigate` opened a second copy of all tabs.
- **AI:** the app calls Edge Functions through `callFunction` in `src/api/ai.js`. Gemini functions start with `requireAuthenticatedAiUser` (login and AI limits), call `generateStructuredJson` and log with `logAiUsage`, all in `supabase/functions/_shared/`. The limits count the rows that `logAiUsage` writes, so a function that does not log has no limit. Every function has `verify_jwt: false` in `supabase/config.jsonc`, so its own code must check the login. Replies are `{ ok, data }` or `{ error: { code, message } }`. The app shows messages below status 500 to the student.
- **Photos for AI:** `src/lib/photo.js` takes or chooses the photo, and `read-photo` turns it into a note or a list of chapters. The size limit is in two places, `src/api/ai.js` and `read-photo/index.ts`. Change both.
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
- Do not turn on React Compiler. It made New note crash, and lint and tests did not show it.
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

A Windows task ("StudyMate daily commit") commits and pushes `main` every day at 19:40 until 10 Jan 2027. It takes the files of that day from `.git/daily-commits/plan.json`, as they are on disk. Do not leave a listed file half done, and tell the student when a new or changed file is not in the plan, because it stays out of GitHub. A file must be in the plan on the same day as the files that import it, or earlier. Delete this paragraph after 10 Jan 2027.
