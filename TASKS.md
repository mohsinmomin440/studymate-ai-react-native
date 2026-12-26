# Tasks

Tick a task only after checking it in the running app. **[Ask first]** means it changes the live database, so the student must approve it.

## Step 0: Planning
- [x] Choose technology
- [x] Choose UI style (first Summit Story, then Metro Map, now Metro Express)
- [x] Write documents

## Step 1: Foundation
- [x] Create the Expo project
- [x] `lib/theme.js`: colors, font, spacing
- [x] Components: Button, Card, Input, Sheet, EmptyState
- [x] 5 bottom tabs
- [x] Metro map and floating bottom navigation
- [x] Home screen with sample data
- [ ] **Check:** student approves the UI on a phone

## Step 2: Login and profile
- [x] `lib/supabase.js` connection
- [x] Email and password login, sign up, forgot password
- [x] Email code login
- [x] Guest login
- [x] Profile, edit profile, photo upload
- [x] **Check:** still logged in after closing and opening the app

## Step 3: Daily study
- [x] Subjects: add, edit, delete
- [x] **[Ask first]** Add the `chapters.is_completed` column
- [x] Chapters: add, tick, delete
- [x] Tasks: Today, Upcoming, Done, repeat
- [x] Exams and countdown
- [x] Home with real data
- [x] **Check:** ticking a chapter moves the marker up

## Step 4: Notes and flashcards
- [x] Text notes
- [x] **[Ask first]** Deploy `extract-pdf-text`
- [x] PDF upload
- [x] AI summary and key points
- [x] Ask a question on a note
- [x] AI flashcards
- [x] Card review (SM-2)
- [x] **Check:** a real PDF gives a summary and cards (live project, in a browser)

## Step 5: AI and focus
- [x] **[Ask first]** Deploy `ai-chat`
- [x] Guide chat and history
- [x] Planner
- [x] Focus timer
- [x] Stats and streak
- [x] **Check:** stats update after a focus session (live project, in a browser)

## Step 6: Extras
- [ ] Google and GitHub login
- [ ] Guest can turn the account into a full account
- [x] Reminders
- [ ] Fingerprint lock
- [ ] Dark mode
- [ ] **Check:** everything works in an APK on a real phone

## Step 6b: Metro Express redesign
- [x] Gradient buttons, headers, tab bar and start animation
- [x] Home with the train ride
- [x] Readiness score and best next step
- [x] Study heatmap
- [ ] **Check:** student approves the new design on a phone (motion, vibration, start)

## Step 7: Submission
- [ ] All tests in `docs/TESTING.md`
- [ ] Final APK
- [ ] Real app screenshots in the README
- [ ] Project report and PPT
- [ ] Viva practice
