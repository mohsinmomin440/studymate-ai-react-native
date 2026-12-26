# Features and Screens

## Navigation

```mermaid
flowchart TD
    Login --> Home
    Home --> Exams
    Home --> Planner
    Home --> Focus
    Home --> Stats
    Subjects --> Subject[Subject detail]
    Subject --> Note
    Subject --> Deck[Flashcard review]
    Note --> Deck
    Profile --> Edit[Edit profile]
    Tabs[Bottom tabs] --> Home
    Tabs --> Subjects
    Tabs --> Guide[AI Guide]
    Tabs --> Tasks
    Tabs --> Profile
```

## 1. Login
- Email and password, sign up, forgot password
- 6-digit email code
- Forgot password uses the same code, then asks for a new password
- Google and GitHub
- Guest. Profile has "Save my account", which adds Google, GitHub or an email and keeps the data. Logging out of a guest account loses its data, so the app warns first

## 2. Home
- A train on a bridge. It stops at the next unfinished chapter of the next exam's subject
- "3 stops to DBMS" and the days left
- **Readiness score:** 0 to 100. Chapters give 50 points, remembered flashcards 30, study time 20. Tap it to see why
- **Best next step:** due cards, the next chapter or a focus session, whichever adds the most points for each minute
- Today's tasks
- Shortcuts: Focus, Exams, Planner, Stats
- **No exam added:** the card says "Add your next exam"

## 3. Subjects
- Metro map: the next exam's subject is the main line, with up to 3 other subjects
- List with color, icon and progress
- Add, edit and delete

## 4. Subject detail
- Readiness score of this subject
- Chapters: add, tick, delete
- Notes and flashcard decks of this subject

## 5. AI Guide
- Ask any study doubt
- Follow-up chips: "Make it simpler", "Viva question"
- Old chats are saved

## 6. Tasks
- Today, Upcoming, Done
- Title, subject, priority, due date, repeat, reminder
- Finishing a repeating task creates the next one
- Reminder: 30 minutes before, or at 6 PM when no time is chosen. Off for a new task

## 7. Note
- Write text or upload a PDF
- AI summary and key points
- Ask a question after the summary is made. The answer comes only from this note
- Make flashcards from the note. AI reads its first 12,000 letters
- Notes and decks of a deleted subject are shown on the Subjects screen
- **Long PDF:** the first 60,000 letters are used
- **Scanned PDF:** it has no readable text, so the app says it is not supported

## 8. Flashcards
- 5, 10 or 15 AI cards from a note or topic, or add cards by hand
- Tap to flip, then Again, Good or Easy
- The SM-2 algorithm picks the next review date

| Answer | Next review |
|---|---|
| Again | Tomorrow, count starts again |
| Good or Easy, 1st time | 1 day |
| Good or Easy, 2nd time | 6 days |
| After that | Last gap × ease factor |

## 9. Exams
- Title, subject, date, time, place
- Countdown
- Reminder 1 day and 2 hours before. On for a new exam

## 10. Planner
- Input: hours per day, today or 7 days, goal, weak subjects
- AI also gets pending tasks and coming exams
- Student checks the plan, saves it and ticks blocks
- A new saved plan replaces the old one

## 11. Focus
- 25 minutes study, 5 minutes break
- The front of a train shows the time
- Choose a subject, pause, stop. Stopping saves the time if it is 1 minute or more
- If saving fails, the session stays on the phone and can be saved again
- A notification comes when the time is over, also when the app is closed
- The end time is saved, so the timer stays correct if the app goes to the background

## 12. Stats
- Heatmap of the last 12 weeks and the best weekday. Tap a day to see its time
- Study time for the last 7 days
- Streak: days in a row with at least one session
- Time for each subject

## 13. Profile
- Photo, name, bio, college, course, semester, daily goal
- Dark mode and fingerprint lock. They are saved on this phone
- The lock asks when the app starts and after 30 seconds in the background. The phone PIN also works
- Logout

## Not included

Quiz, study groups, XP and levels, subtasks, offline mode.
