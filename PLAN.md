# StudyMate AI: React Native Full Plan

**What it is:** an AI study app for college students. Subjects, tasks, notes, flashcards, a focus timer and AI in one place.
**The idea:** preparing for an exam is like a metro ride. A subject is a line, a chapter is a station, and the exam is the last station.
**Project folder:** `D:\BCA\SEM-6\studymateai-react-native`. The old Flutter app (`studymateai-flutter`) is not changed.
**Language:** the whole app and all documents are in English.
**Final UI:** Metro Express. Images: `design\v5\app\home.png`, `subject.png`, `focus.png`

## 1. Technology
- **Language:** JavaScript. Screens are `.jsx`, logic is `.js`
- **App:** React Native + Expo
- **Navigation:** Expo Router (a file in `src/app/` becomes a screen)
- **Database, login, storage:** Supabase (PostgreSQL)
- **Loading and saving data:** TanStack Query
- **AI:** Gemini, called from Supabase Edge Functions. The API key is never in the app
- **Illustrations and charts:** react-native-svg
- **Animation:** Reanimated
- **Icons and font:** Lucide icons, Overpass font
- **Edge Functions:** TypeScript (4 are already written)

## 2. Project structure
```
studymateai-react-native/
├── src/app/         Screens, 1 file = 1 screen
├── src/components/  UI parts, 1 folder = 1 feature
├── src/api/         Database and AI calls, 1 file = 1 feature
├── src/context/     Login, settings and focus timer, shared by all screens
├── src/lib/         Supabase connection, theme, calculations
├── assets/        Logo and fonts
├── supabase/      Migrations and Edge Functions
├── design/        UI mockups
└── docs/          Documents
```
**Easy rule:** what you see is in `app` and `components`, data is in `api`, calculation is in `lib`.
**Data flow:** Screen → `src/api/` → Supabase → Screen.
The full file list is in `docs/PROJECT_STRUCTURE.md`.

## 3. UI: Metro Express
- A train in an evening city on Home and Login, a train on Focus, a metro map on Subjects. This is the identity of the app
- Gradient header with a metro line on the other screens
- Floating bottom navigation
- One red gradient button on each screen
- No glass, blur or thick borders
- Light and dark mode
- Finishing a chapter moves the train to the next station

Colors, font and sizes are in `docs/UI_DESIGN.md`.

## 4. Screens
1. **Login:** email and password, email code, Google, GitHub, guest, forgot password
2. **Home:** train ride to the next exam, readiness score, best next step, today's tasks, shortcuts
3. **Subjects:** list with color, icon and progress
4. **Subject detail:** tick chapters, see notes and flashcard decks
5. **AI Guide:** ask doubts, old chats, "Make it simpler" and "Viva question" chips
6. **Tasks:** Today, Upcoming, Done, with priority, due date, repeat and reminder
7. **Note:** text or PDF, AI summary, key points, ask a question
8. **Flashcards:** AI cards, tap to flip, then Again, Good or Easy
9. **Exams:** date, time, place, countdown, reminder
10. **Planner:** AI makes a timetable from hours and weak subjects
11. **Focus:** train timer, 25 minutes study and 5 minutes break
12. **Stats:** 12-week heatmap, 7-day chart, streak, time for each subject
13. **Profile:** photo, college details, goal, dark mode, fingerprint lock, logout

**Not included:** quiz, groups, XP and levels, subtasks, offline mode.

## 5. Database
The existing Supabase tables are used: `profiles`, `subjects`, `chapters`, `tasks`, `exams`, `documents`, `document_chunks`, `document_summaries`, `flashcard_decks`, `flashcards`, `flashcard_reviews`, `study_sessions`, `study_plans`, `study_plan_items`, `ai_conversations`, `ai_messages`.

- **Storage:** `documents` for PDFs, `avatars` for photos
- **Security:** with RLS, each student sees only their own data
- **One new column was added:** `chapters.is_completed` saves a finished chapter, and the metro map depends on it. Old data is not affected

## 6. AI functions
- **Ready:** `summarize-document`, `document-question-answering`, `generate-flashcards`, `generate-study-plan`
- **To build:** `ai-chat` for the Guide, `extract-pdf-text` for PDF notes
- **Limits:** 60 requests an hour for a student, 10 a day for a guest, shared with the Flutter app

## 7. Order of work

| Step | Work | Check |
|---|---|---|
| 1 | Expo setup, theme, components, 5 tabs, Home UI | UI looks right on a phone |
| 2 | Login and profile | Still logged in after reopening the app |
| 3 | Subjects, chapters, tasks, exams, Home data | Ticking a chapter moves the marker |
| 4 | Notes and flashcards | A real PDF gives a summary and cards |
| 5 | AI Guide, planner, focus, stats | Stats update after a focus session |
| 6 | Google/GitHub login, fingerprint, reminders, dark mode | Everything works in an APK on a phone |
| 7 | Testing, APK, screenshots, report, viva | Ready to submit |

## 8. Student's part
- Install Expo Go on the phone to see the UI from Step 1
- Add the redirect URL `com.studymate.rn://login-callback` in the Supabase dashboard when needed
- Test each step on the phone and give feedback

## 9. Needs the student's approval
These change the live Supabase project, which the Flutter app also uses:
- Adding the `is_completed` column
- Deploying `ai-chat` and `extract-pdf-text`

## 10. Other files
- `PROJECT_STATUS.md`: where the project is now
- `TASKS.md`: detailed checklist
- `docs/`: architecture, structure, database, features, UI, AI functions, setup, testing, viva
