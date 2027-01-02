# Project Status

**Last update:** 2 January 2027
**Now:** The code of Steps 1 to 6 is built, waiting for the student to check it on a phone.
**Next:** Install the APK with version code 4 (Metro Express design, speed and smart features), then finish the phone check (notes, flashcards, planner, focus, stats, logins, fingerprint)

This file shows where the project is right now. The detailed checklist is in [TASKS.md](TASKS.md).

## Steps

| Step | Work | Status |
|---|---|---|
| 0 | Planning, UI design, documents | ✅ Done |
| 1 | Expo setup, theme, tabs, Home UI | 🔄 Built, phone check pending |
| 2 | Login and profile | 🔄 Built, phone check pending |
| 3 | Subjects, tasks, exams | 🔄 Built, phone check pending |
| 4 | Notes and flashcards | 🔄 Built, phone check pending |
| 5 | AI Guide, planner, focus, stats | 🔄 Built, phone check pending |
| 6 | Google/GitHub login, reminders, fingerprint, dark mode | 🔄 Built, phone check pending |
| 6b | Metro Express redesign, readiness score, heatmap | 🔄 Built, phone check pending |
| 6c | Speed, forecast, weak topics, listen, smart revision, exam route, search, insights, memory curve, photo to note and chapters | 🔄 Built, phone check pending |
| 7 | Testing, APK, report, viva | ⬜ Not started |

Status: ⬜ Not started, 🔄 In progress, ✅ Done, ⛔ Blocked

## Ready

- **Documents:** plan, architecture, database, features, UI, setup, testing, viva
- **UI mockups:** in `design/v4/`. The old Summit Story code is in `design/backup/ui-summit-story-2026-12-24.zip`
- **Backend from the Flutter app:** database tables, RLS security, storage and code for 4 AI functions

- **App:** Expo SDK 58 project with 5 tabs, login, guest login, email code, forgot password, profile and photo upload
- **Study data:** subjects, chapters, tasks (with repeat) and exams
- **UI:** Metro Express design with start animation and gradients, light and dark
- **Home:** the train shows the chapters of the next exam's subject, with a readiness score and the best next step. There is no sample data in the app
- **Notes:** text notes, PDF upload, AI summary, key points, questions on a note
- **Flashcards:** made by AI from a note or topic, or by hand. Review with SM-2
- **Guide:** chat, follow-up chips and old chats
- **Focus:** 25 minute timer and 5 minute break. It stays right when the app is closed
- **Stats:** streak, daily goal, 12-week heatmap, last 7 days, time for each subject
- **Planner:** AI plan for today or 7 days, with ticks
- **Login extras:** Google, GitHub, and a guest can save the account without losing data
- **Reminders:** tasks, exams and the end of the focus timer
- **Settings:** dark mode and fingerprint lock
- **Database:** `chapters.is_completed` is live
- **AI functions:** `extract-pdf-text` and `ai-chat` are live, with the 4 functions from the Flutter app

## Remaining

- **Phone check:** version code 2 is installed on a Moto G85 from Expo (account `mohsin4400`, `preview` profile). It still has the old Summit Story design. Version code 3 (Metro Map) was built but is now old. Version code 4 (Metro Express) was built on 26 Dec 2026 and is not installed on a phone yet. The check is partly done, see `docs/TESTING.md`. The test data (subject "Test DBMS", exam "Test final", 2 tasks) is still in the guest account

## Waiting for student's approval

These change the live Supabase project, which the Flutter app also uses.

| Work | When | Answer |
|---|---|---|
| Add the `chapters.is_completed` column | Step 3 | ✅ Approved and applied, 23 Dec 2026 |
| Deploy `extract-pdf-text` | Step 4 | ✅ Approved and deployed, 23 Dec 2026 |
| Deploy `ai-chat` | Step 5 | ✅ Approved and deployed, 23 Dec 2026 |
| Deploy `read-photo` | Step 6c | ✅ Approved and deployed, 26 Dec 2026 |

## Decisions

| Date | Decision | Reason |
|---|---|---|
| 23 Dec 2026 | React Native + Expo with JavaScript | Simple code, easy to explain in the viva |
| 23 Dec 2026 | Supabase, not Firebase | SQL tables, and the existing backend is reused |
| 23 Dec 2026 | UI style: Summit Story | Shows progress on a mountain and looks different |
| 23 Dec 2026 | App and documents in English only | Student's choice |
| 23 Dec 2026 | No quiz, groups, XP or subtasks | Keeps the app small |
| 23 Dec 2026 | Read only the first 60,000 letters of a PDF | The AI functions do not use more, and long PDFs stay fast |
| 23 Dec 2026 | Questions on a note open after its summary is made | Making the summary also prepares the note for questions |
| 24 Dec 2026 | Code moved to `src/`, with a folder for each feature | 47 components in one folder were hard to read |
| 24 Dec 2026 | UI style changed to Metro Map with floating bottom navigation | Student's choice. It replaces Summit Story |
| 24 Dec 2026 | Public GitHub repository with an "All Rights Reserved" license, not an open source one | The student wants people to see the code but not copy or change it |
| 25 Dec 2026 | UI style changed to Metro Express | Student's choice: keep the train idea, with a better layout, gradients and a start animation |
| 26 Dec 2026 | React Compiler is not used | It made New note crash, and lint and tests did not see it. Without it, typing in a form needs more work (487 ms instead of 269 ms for 12 letters on a slowed browser). Changing tabs is almost the same |

## Problems

- **`@/` imports not found (29 Dec 2026, solved):** the Android bundle stopped with `Unable to resolve "@/api/auth"`. A `tsconfig.json` without `paths` was in the project, and Expo ignores `jsconfig.json` when that file exists. Expo creates it because of the `.ts` files in `supabase/functions/`. Fixed by adding `paths` to `tsconfig.json`. Do not delete that file.
- **Slow app (26 Dec 2026, improved in the code):** every screen loaded its data again, nothing was kept on the phone, and forms waited for two requests. Now the lists have a copy on the phone, data younger than a minute is not loaded again, and forms close when Supabase confirms. In a browser with a fake backend that answers in 0.8 seconds: opening the app again went from 3.3 to 1.8 seconds, and opening Exams and Stats from 5 downloads to 0. Not measured on a phone yet.
- **Photo reading (26 Dec 2026, open):** `read-photo` is live, but it was not tried with a real photo and real AI yet.

- **Two copies of the tabs (23 Dec 2026, solved):** the "Go to Subjects" button on Exams opened a second copy of all tabs, and the Home colors disappeared in the browser. Fixed by using `router.dismissTo` instead of `router.navigate`.

- **Slow AI (23 Dec 2026, improved):** AI answers took 6 to 37 seconds and some stopped with `ai_timeout`. `_shared/gemini.ts` now asks Gemini 3 for the lowest thinking level, gives up on a slow model after 12 seconds and tries a faster Lite model. The secret `GEMINI_MODEL` is now `gemini-3.5-flash-lite`. In 8 live requests there was no timeout, and answers took 3 to 12 seconds.
- **Flutter copy:** `../studymateai-flutter` still has the old `_shared/gemini.ts`. Deploying the functions from that folder would bring the slow AI back. Deploy only from this folder.

- **Redirect URL in the Flutter copy:** `../studymateai-flutter` may not list the new redirect URL in its Supabase config. Do not run `supabase config push` from that folder, because it could remove the URL.

When something is blocked, write what happened, when, and how it was solved.

## History

| Date | What happened |
|---|---|
| 23 Dec 2026 | Plan, UI mockups and all documents created |
| 23 Dec 2026 | Step 1 built. Android bundle, Expo Doctor and lint pass. Checked in a browser at 3 phone sizes, not yet on a real phone |
| 23 Dec 2026 | Step 2 built. All login and profile flows pass in a browser against a test server. Live Supabase was only read. A real login on a phone is not tested yet |
| 23 Dec 2026 | Step 3 built. `chapters.is_completed` added to the live database. 9 unit tests and all browser flows pass on a test server. Saving to the live database from the app and the Android date picker are not tested yet |
| 23 Dec 2026 | Step 4 built. 13 unit tests and all browser flows of Steps 2, 3 and 4 pass on a test server. The real `extract-pdf-text` code ran on this computer with test PDFs. AI answers were samples. Live AI, the live database and the phone file picker are not tested yet |
| 23 Dec 2026 | `extract-pdf-text` deployed to the live project. It answers and refuses requests without a login. A real PDF upload on the live project is not tested yet |
| 23 Dec 2026 | Step 5 built. 17 unit tests and all browser flows of Steps 2 to 5 pass on a test server. The real `ai-chat` code ran on this computer with a fake Gemini. Live AI, the live database and a phone are not tested yet |
| 23 Dec 2026 | `ai-chat` deployed. Checked on the live project in a browser with a guest account: login stays, chapter tick, PDF upload, summary, question, cards, review, Guide, plan, focus and stats work. The "not in your note" answer was not checked because the AI timed out. The test data was deleted; the empty guest account remains. A phone is not tested yet, because Expo Go could not be downloaded to the emulator |
| 23 Dec 2026 | AI speed fix deployed to 5 functions (`ai-chat`, `summarize-document`, `document-question-answering`, `generate-flashcards`, `generate-study-plan`). The database was not changed |
| 23 Dec 2026 | Secret `GEMINI_MODEL` changed from `gemini-3.5-flash` to `gemini-3.5-flash-lite`. All 5 Gemini functions answered on the live project. Test data deleted; a second empty guest account remains |
| 24 Dec 2026 | Documents corrected: README, DATABASE and this file now match the code. Commands and architecture added to CLAUDE.md. 19 unit tests and lint pass. The Step 6 features were not run in this check |
| 24 Dec 2026 | Redirect URL `com.studymate.rn://login-callback` added to the live Supabase project, with the student's permission. The Flutter URL stays and no other setting changed. Google and GitHub login are not tested yet |
| 24 Dec 2026 | Project linked to Expo and the first APK built in about 20 minutes. Expo keeps the signing key. The APK is not tested on a phone yet |
| 24 Dec 2026 | APK size cut from 101 MB to 51 MB by building only for phone processors (`expo-build-properties`). On a real phone these work: form errors, guest login, staying logged in, subject, chapters, marker on the mountain, exam countdown, date picker and task reminder. No crash. The rest is not tested yet |
| 24 Dec 2026 | Project structure changed: `src/`, feature folders, `context/`, and `study.js` and its tests split by topic. The app works the same. 19 unit tests, lint, Expo Doctor and Android export pass, and all screens open in a browser with a fake backend. The APK on the phone still has the old structure |
| 24 Dec 2026 | Whole UI changed to the Metro Map design: map on Home and Login, chapters as stations, train timer, floating bottom navigation, Overpass font, new app icon. Database, AI and login code did not change. 23 unit tests, lint, Expo Doctor and Android export pass. The main screens were checked in a browser with a fake backend, in light, dark and on a small screen. The new design is not tested on a phone yet |
| 24 Dec 2026 | APK with the Metro Map design built on Expo (version code 3) in about 10 minutes. The folder is not a git repository, so the build needs `EAS_NO_VCS=1`. Not tested on a phone yet |
| 24 Dec 2026 | Project put in git and pushed to the public repository `mohsinmomin440/studymate-ai-react-native` with an "All Rights Reserved" license, at the student's choice. `.env` and APK files are not in git. 23 unit tests and lint pass |
| 25 Dec 2026 | The student asked for a completely new, more advanced design with smart features (readiness score, next step, better stats). Three mockups made: J Forecast, K Memory Map, L OMR Sheet, in `design/v5/`. Waiting for the student to choose one. No app code changed |
| 25 Dec 2026 | The student did not choose J, K or L and asked to keep the train idea. Metro Express built: start animation, train ride on Home, gradient buttons, sliding tab bar, readiness score, best next step and study heatmap. New packages: `expo-linear-gradient`, `expo-haptics`. The database, AI functions and login code did not change. 28 unit tests, lint, Expo Doctor and Android export pass. Checked in a browser with a fake backend: light, dark, a 320 wide screen and an empty account. `node_modules` was missing from the folder and was installed again. Not tested on a phone yet |
| 26 Dec 2026 | Speed work and new features: lists saved on the phone, shorter start, exam day forecast, weak topics with practice, Listen (`expo-speech`), note and chapters from a photo (new function `read-photo`, not deployed). The live database was not changed. 33 unit tests, lint, Expo Doctor and Android export pass. All new flows pass in a browser with a fake backend and sample AI answers. Camera, voice, real AI and a phone are not tested yet |
| 26 Dec 2026 | Five more features without AI and without server changes: smart revision, exam route, search, study insights and memory curve. 39 unit tests, lint, Expo Doctor and Android export pass. Checked in a browser with a fake backend, light and dark. Not tested on a phone yet |
| 26 Dec 2026 | `read-photo` deployed to the live project, with the permission of the student. It answers and refuses requests without a login. The other 6 functions and the database did not change. A real photo is not tested yet |
| 26 Dec 2026 | Check before the APK. New start animation: train, city and a curtain, then the train on Home drives in. A crash on New note was found and fixed (React Compiler, removed). Done tasks are drawn 30 at a time. All screens and forms open without errors in a browser with a fake backend: light, dark and 320 wide. Not tested on a phone yet |
| 26 Dec 2026 | APK with the Metro Express design, speed changes and smart features built on Expo (version code 4). Not tested on a phone yet |
| 26 Dec 2026 | The finished work of Step 6c goes to GitHub in 16 parts, one commit a day until 10 Jan 2027, at the student's choice. A Windows task on this computer does it. Tests and lint pass after each part |
| 29 Dec 2026 | Fixed the `@/` import error: `paths` added to `tsconfig.json`. The Android export passes. The app opens in Expo Go on the Android emulator, checked up to the login screen |
| 29 Dec 2026 | New look at the student's request: three blues (`#8EB2EA`, `#77A1E3`, `#5C8BD7`) on a night background, dark by default, gradient buttons with a moving light, and parts of a screen that appear one after another. New login screen: a book, the AI and four feature cards, with a switch for Log in or Create account and a show password button. App icon and splash are blue too. The database, AI functions and login code did not change. Checked in a browser with a fake backend: light, dark and 320 wide. The login screen was also checked on the Android emulator. It needs a new APK for the icon. Not checked on a real phone yet |
| 1 Jan 2027 | A daily work plan from 11 January to 1 April 2027 added to `TASKS.md`: phone check, quality, report and release. Labels and issues for the open work added on GitHub. No app code changed |
| 2 Jan 2027 | README rewritten with a banner, CI added (tests, lint and Android bundle), version code raised to 5 for the first public beta release |
