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

## Step 6c: Speed and smart features
- [x] Lists saved on the phone, fewer downloads, forms close sooner, shorter start
- [x] Exam day forecast and daily target
- [x] Weak topics and practice
- [x] Listen to a summary or card
- [x] Smart revision, exam route, search, study insights, memory curve
- [x] **[Ask first]** Deploy `read-photo`
- [ ] Note from a photo (real AI)
- [ ] Chapters from a syllabus photo (real AI)
- [ ] **Check:** speed, camera and voice in the APK on a phone

## Step 7: Submission
- [ ] All tests in `docs/TESTING.md`
- [ ] Final APK
- [ ] Real app screenshots in the README
- [ ] Project report and PPT
- [ ] Viva practice

## Daily work: 11 January to 1 April 2027

One small task a day, done and committed on the real day. A missed day moves to the next free day. A test that passes is also work: write its result.

### January: phone check. Write each result in `docs/TESTING.md` and fix what fails
- [ ] **11 Jan:** Build a new APK (raise `versionCode` first) and install it
- [ ] **12 Jan:** Tests 1 to 3: email login
- [ ] **13 Jan:** Tests 4 to 6: guest, Google, logout
- [ ] **14 Jan:** GitHub login, and a guest saves the account
- [ ] **15 Jan:** Fingerprint lock
- [ ] **16 Jan:** Tests 7 to 9: subjects and chapters
- [ ] **17 Jan:** Tests 10 and 11: tasks and repeat
- [ ] **18 Jan:** Tests 12 and 13: exams and delete
- [ ] **19 Jan:** Tests 14 and 15: PDF notes
- [ ] **20 Jan:** Tests 16 to 18: summary and questions
- [ ] **21 Jan:** Tests 19 and 20: flashcards
- [ ] **22 Jan:** Tests 21 and 22: Guide and AI limit
- [ ] **23 Jan:** Tests 23 and 24: focus and stats
- [ ] **24 Jan:** Tests 25 and 26: no internet, two accounts
- [ ] **25 Jan:** Test 27: dark and light look on all screens
- [ ] **26 Jan:** Test 28: large phone font
- [ ] **27 Jan:** Tests 29 to 31: speed and saved lists
- [ ] **28 Jan:** Tests 32 and 33: photo to note and chapters
- [ ] **29 Jan:** Tests 34 and 35: listen and weak cards
- [ ] **30 Jan:** Tests 36 to 38: revision, exam route, search
- [ ] **31 Jan:** Fix the problems that are still open from the phone check

### February: quality
- [x] **1 Feb:** (done early, 1 Jan) Unit tests for the form checks in `src/lib/validate.js`
- [ ] **2 Feb:** Unit tests for the messages in `src/lib/errors.js`
- [ ] **3 Feb:** More date tests: end of month and leap year
- [ ] **4 Feb:** More task tests: repeat at the end of a month
- [ ] **5 Feb:** More flashcard tests: review dates after many wrong answers
- [ ] **6 Feb:** More timer tests: app closed during focus and break
- [ ] **7 Feb:** More readiness tests: no chapters, no cards, exam today
- [ ] **8 Feb:** More planner tests: empty and very long plans
- [ ] **9 Feb:** More exam route tests: few days and many chapters
- [ ] **10 Feb:** More search tests: empty text and capital letters
- [ ] **11 Feb:** Screen reader labels: login and account screens
- [ ] **12 Feb:** Screen reader labels: Home and Stats
- [ ] **13 Feb:** Screen reader labels: subjects and chapters
- [ ] **14 Feb:** Screen reader labels: notes and photo note
- [ ] **15 Feb:** Screen reader labels: flashcards and revision
- [ ] **16 Feb:** Screen reader labels: tasks and exams
- [ ] **17 Feb:** Screen reader labels: Focus, Guide and Planner
- [ ] **18 Feb:** Check all screens on a small phone (320 wide)
- [ ] **19 Feb:** Check text contrast in the light look
- [ ] **20 Feb:** Check text contrast in the dark look
- [ ] **21 Feb:** Check loading, empty and error states of the 5 tabs
- [ ] **22 Feb:** Check loading, empty and error states of the study screens
- [ ] **23 Feb:** Check the messages for photo and PDF errors
- [ ] **24 Feb:** Check the messages for AI errors and limits
- [ ] **25 Feb:** Check saving on a slow connection
- [ ] **26 Feb:** Measure the app start on a phone and write it down
- [ ] **27 Feb:** Check long lists: many tasks, notes and cards
- [ ] **28 Feb:** Remove unused code and build a test APK

### March: report, PPT and viva
- [ ] **1 Mar:** Report: outline in `docs/REPORT.md`
- [ ] **2 Mar:** Report: introduction
- [ ] **3 Mar:** Report: problem and goals
- [ ] **4 Mar:** Report: similar apps and what is different here
- [ ] **5 Mar:** Report: technology and why it was chosen
- [ ] **6 Mar:** Report: requirements
- [ ] **7 Mar:** Report: use case diagram
- [ ] **8 Mar:** Report: data flow diagram
- [ ] **9 Mar:** Report: ER diagram
- [ ] **10 Mar:** Report: table descriptions
- [ ] **11 Mar:** Report: architecture
- [ ] **12 Mar:** Report: login and profile module
- [ ] **13 Mar:** Report: subjects, tasks and exams module
- [ ] **14 Mar:** Report: notes and flashcards module
- [ ] **15 Mar:** Report: AI functions module
- [ ] **16 Mar:** Report: focus, stats and readiness module
- [ ] **17 Mar:** Report: security and RLS
- [ ] **18 Mar:** Report: testing and results
- [ ] **19 Mar:** Take new app screenshots and put them in the README
- [ ] **20 Mar:** Report: screenshots of all screens
- [ ] **21 Mar:** Report: limits and future work
- [ ] **22 Mar:** Report: references, then read the whole report once
- [ ] **23 Mar:** PPT: outline and text of each slide
- [ ] **24 Mar:** PPT: diagrams and screenshots
- [ ] **25 Mar:** Viva practice: app and React Native questions
- [ ] **26 Mar:** Viva practice: database and security questions
- [ ] **27 Mar:** Viva practice: AI and calculation questions
- [ ] **28 Mar:** Follow `docs/SETUP.md` in a clean folder and correct it
- [ ] **29 Mar:** Compare all documents with the code
- [ ] **30 Mar:** Build the final APK
- [ ] **31 Mar:** Run all tests in `docs/TESTING.md` on the final APK

### April: release
- [ ] **1 Apr:** Publish the `v1.0.0` release with the checked APK
