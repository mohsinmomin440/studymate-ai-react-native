# Testing

Fill **Result** with Pass or Fail while testing on a real phone. Results so far are from a Moto G85 (Android 16) on 24 December 2026, with a guest account.

## Login

| No | Do this | Should happen | Result |
|---|---|---|---|
| 1 | Login with correct email and password | Home opens | |
| 2 | Login with wrong password | Clear error, stays on Login | Pass |
| 3 | Close and open the app | Still logged in | Pass |
| 4 | Continue as guest | Home opens with empty data | Pass |
| 5 | Login with Google | Returns to the app and opens Home | |
| 6 | Logout | Login screen, back button does not open Home | |

## Study data

| No | Do this | Should happen | Result |
|---|---|---|---|
| 7 | Add a subject with an empty name | Error, not saved | Pass |
| 8 | Add a subject and 4 chapters | Shown in the list | Pass |
| 9 | Tick 2 of 4 chapters | Progress 50%, marker moves up | Pass |
| 10 | Add a task for today | Shown in Today and on Home | |
| 11 | Finish a daily repeating task | Next day's task is created | |
| 12 | Add an exam 5 days from now | Home shows 5 days | Pass |
| 13 | Delete a subject | Asks first, then deletes | |

## Notes and AI

| No | Do this | Should happen | Result |
|---|---|---|---|
| 14 | Upload a text PDF | Note is created | |
| 15 | Upload a scanned PDF | Message: not supported | |
| 16 | Make a summary | Summary and key points | |
| 17 | Ask something that is in the note | Correct answer | |
| 18 | Ask something not in the note | Says the note does not cover it | |
| 19 | Make 10 flashcards | 10 cards are saved | |
| 20 | Press Again on a card | Next review is tomorrow | |
| 21 | Ask the Guide a follow-up | It remembers the chat | |
| 22 | Make more than 10 AI requests as a guest | Limit message | |

## Focus and stats

| No | Do this | Should happen | Result |
|---|---|---|---|
| 23 | Start focus, leave the app for 2 minutes, return | Time is correct | |
| 24 | Finish a session | Stats and streak update | |

## Whole app

| No | Do this | Should happen | Result |
|---|---|---|---|
| 25 | Turn off internet and save a task | Error, no crash | |
| 26 | Login with two accounts | Each sees only its own data | |
| 27 | Turn on dark mode | All screens are readable | |
| 28 | Use large phone font | Text is not cut | |

## Speed and new features

| No | Do this | Should happen | Result |
|---|---|---|---|
| 29 | Close the app and open it again | Home shows the data at once | |
| 30 | Open the app without internet | The last data and a clear message | |
| 31 | Log out and log in with another account | No data of the first account | |
| 32 | Take a photo of a handwritten page | A text note opens | |
| 33 | Take a photo of a syllabus | Chapters to choose, then added in order | |
| 34 | Press Listen on a summary and leave the screen | It reads aloud, then stops | |
| 35 | Practice weak cards | Review dates stay the same | |
| 36 | Start smart revision with due cards in 2 decks | Cards of both decks, then "Nothing to revise" | |
| 37 | Add the exam route to the tasks, then make it again | No task is there twice | |
| 38 | Search a chapter and a task | Both open the right screen | |

## Automatic tests

The files in `src/lib/study/` have no UI or database, so they are tested with `npm test`: SM-2 dates, streak, reminders and time format.
