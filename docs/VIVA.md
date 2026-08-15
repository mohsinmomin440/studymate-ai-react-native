# Viva Questions

Answers are short so they are easy to say. They describe the planned app; check them again when coding is finished.

## Project

**What is StudyMate AI?**
A mobile app for college students. It keeps subjects, tasks, notes and exams in one place, and AI helps to understand and revise.

**What problem does it solve?**
Students use separate apps for notes, to-do, timer and AI. This app joins them, so AI can work on the student's own notes and exams.

**Why the metro map design?**
It shows progress. A subject is a metro line and each chapter is a station. Finishing a chapter moves the train on Home one stop closer to the exam.

## React Native

**What is React Native?**
A framework from Meta to build Android and iOS apps with JavaScript. It shows real native UI, not a web page.

**React or React Native?**
React builds websites with tags like `div`. React Native builds mobile apps with `View` and `Text`.

**What is Expo?**
A set of tools on top of React Native. It makes running, camera, notifications and APK builds easier.

**What is JSX?**
A way to write UI inside JavaScript.

**Props or state?**
Props come from the parent and cannot be changed by the child. State belongs to the component, and changing it updates the screen.

**What do `useState` and `useEffect` do?**
`useState` stores a value for the screen. `useEffect` runs code after the screen renders, such as starting a timer.

**Why TanStack Query?**
It handles loading, errors, caching and refresh, so each screen needs less code.

## Database

**Why Supabase and not Firebase?**
Our data is related: a subject has chapters, notes and tasks. SQL tables with foreign keys fit this well.

**What is RLS?**
Row Level Security. The database itself allows a student to see only their own rows.

**Is it safe to keep the anon key in the app?**
Yes, it is made to be public. RLS protects the data. The secret keys stay on the server.

**Primary key and foreign key?**
A primary key identifies a row. A foreign key points to a row in another table, such as `chapters.subject_id`.

**Is the database normalized?**
Mostly up to 3NF. `exams.subject_name` is repeated on purpose, so an exam keeps its name after the subject is deleted.

## AI

**Which AI is used?**
Google Gemini, through its API. We did not train a model.

**Where is the API key?**
In Supabase secrets on the server. The app calls our Edge Function, and that calls Gemini.

**What is RAG?**
Retrieval Augmented Generation. We find the parts of the note that match the question, then give only those parts to the AI. This reduces wrong answers.

**What is an embedding?**
A list of numbers that represents the meaning of text. Similar text gets similar numbers.

**Can AI give wrong answers?**
Yes. For note questions we give it only the note text, and it says when the note has no answer. The student should still check important facts.

**How do you control cost?**
Each student gets 60 requests an hour and each guest 10 a day.

## Logic

**What is SM-2?**
A spaced repetition algorithm. Cards you know come back after longer gaps. Cards you forget come back the next day.

**How is the readiness score made?**
It is out of 100. Finished chapters give up to 50 points, remembered flashcards up to 30, and study time in the last 14 days up to 20 (full at 10 hours). It is our own formula and only a guide. The code is in `src/lib/study/readiness.js`.

**How does the app know what the student remembers?**
It uses a forgetting curve: 0.9 to the power of (days since the review ÷ gap of the card). Right after a review it is 100%, and on the day the card comes back it is 90%. A card that was never reviewed counts as 0%.

**How does it choose the best next step?**
For each step it divides the points it can add by the minutes it needs. The biggest result is shown on Home.

**How does the exam day forecast work?**
It uses the same readiness formula, but with the date of the exam instead of today. By then more cards are forgotten and old study time does not count, so the score is lower. The daily target divides the chapters and minutes that are left by the days that are left.

**How does the exam route work?**
It is our own algorithm, not AI. It counts the days until the exam, keeps the last 1 or 2 for revision, and spreads the unfinished chapters evenly over the rest: day = floor(chapter number × study days ÷ number of chapters). The code is in `src/lib/study/route.js`.

**What is the order in smart revision?**
The forgetting curve gives each due card a chance that it is still known. The lowest chance comes first.

**Do the study insights use AI?**
No. They only compare sums of the study sessions, such as this week and the week before.

**What is a weak card?**
A card that was answered with Again, so its ease factor is below 2.5, and that was not yet known 3 times in a row.

**How does the app read a photo?**
The photo goes to our Edge Function, which sends it to Gemini. Gemini can read images. It returns the text of the page or the list of chapters. The photo is not saved.

**How did you make the app fast?**
The main lists are kept on the phone, so the app opens with them at once and loads the new data in the background. Data younger than a minute is not loaded again. A form closes as soon as the database confirms. Long lists and long notes are drawn in parts.

**How is the streak counted?**
Count the days in a row with at least one study session, ending today or yesterday.

**How does the timer work in the background?**
We save the end time, not the remaining seconds. When the app returns, it subtracts the current time from the end time.

## Limits and future work

**What are the limits of the app?**
It needs internet to save and to use AI, scanned PDFs are not supported (a photo of a page is), and AI requests are limited.

**What can be added later?**
Saving without internet, reading scanned PDFs, group study and an iOS release.

## Before the viva

- [ ] Open the Supabase dashboard and check that the project is not paused
- [ ] Keep a demo account with ready data
- [ ] Keep a demo video and screenshots in case the internet fails
- [ ] Practice one full flow: login, add chapter, summary, flashcards, focus, stats
