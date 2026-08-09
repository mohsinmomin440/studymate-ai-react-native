# Project Structure

```
studymateai-react-native/
├── src/                          All code of the app
│   ├── app/                      Screens. 1 file = 1 screen
│   │   ├── _layout.jsx           App start, login check, list of screens
│   │   ├── index.jsx             Opens Home or Login
│   │   ├── +native-intent.js     Ignores the login link, api/auth.js reads it
│   │   ├── (auth)/               Before login: login, email-code
│   │   ├── (tabs)/               Bottom tabs: home, subjects, guide, tasks, profile
│   │   ├── (study)/              subject, note, deck, revise, search, edit-note, exams, planner, focus, stats
│   │   └── (account)/            edit-profile, change-password, save-account
│   │
│   ├── components/               UI parts. 1 folder = 1 feature
│   │   ├── ui/                   Used everywhere: Button, Card, Input, Sheet, Screen...
│   │   ├── metro/                Start animation, city ride, map, trains
│   │   ├── readiness/            Readiness score and next step
│   │   ├── stats/                Study heatmap, weak topics, insights
│   │   ├── subjects/             Chapter line, subject form, syllabus photo, exam route, icon and chooser
│   │   ├── tasks/                Task row and form
│   │   ├── exams/                Exam form
│   │   ├── notes/                Notes list, photo note, AI summary, questions
│   │   ├── flashcards/           Decks, cards, review, memory curve
│   │   ├── guide/                AI chat messages and old chats
│   │   ├── planner/              Plan form
│   │   ├── reminders/            "Remind me" switch, puts reminders on the phone
│   │   └── account/              Social login, settings, lock screen
│   │
│   ├── api/                      Database and AI calls. 1 file = 1 feature
│   │
│   ├── context/                  Shared by all screens
│   │   ├── session.jsx           Who is logged in
│   │   ├── settings.jsx          Dark mode, lock, useTheme and makeStyles
│   │   ├── start.jsx             Is the start animation over?
│   │   └── focus.jsx             Focus timer, runs on every screen
│   │
│   └── lib/                      Helpers with no screen
│       ├── study/                Calculations, tested with npm test
│       │   ├── dates.js          Date and time text
│       │   ├── tasks.js          Today, Upcoming, Done, repeat
│       │   ├── exams.js          Chapter progress and countdown
│       │   ├── metro.js          Places on the metro line, next stop
│       │   ├── flashcards.js     SM-2, weak cards
│       │   ├── timer.js          Focus timer
│       │   ├── readiness.js      Readiness score, memory, next steps, forecast, revision order
│       │   ├── stats.js          Streak, study time, heatmap, insights
│       │   ├── route.js          Exam route: a day for each chapter
│       │   ├── search.js         Search in all lists
│       │   ├── planner.js        Plan by day
│       │   ├── notes.js          Note title from a file name, text for the voice
│       │   └── reminders.js      Which reminders to show and when
│       ├── supabase.js           Database connection
│       ├── queries.js            Load and save lists used by many screens
│       ├── savedLists.js         Copy of the lists on the phone
│       ├── photo.js              Camera and gallery
│       ├── useKeyboardOpen.js    Is the keyboard open?
│       ├── theme.js              Light and dark colors, fonts, spacing
│       ├── reminders.js          Notifications of the phone
│       ├── haptics.js            Small vibrations
│       ├── lock.js               Fingerprint or phone PIN
│       ├── loginUrl.js           Reads the link after Google or GitHub login
│       ├── subjectLook.js        Subject icons and colors
│       ├── validate.js           Form checks
│       └── errors.js             Readable error messages
│
├── tests/                        1 test file for each file in lib/study/
├── supabase/                     Migrations and Edge Functions
├── assets/                       Logo and app icons
├── design/                       UI mockups
├── docs/                         Documents
├── tsconfig.json                 Makes "@/" mean "src/" (Expo reads this one)
├── jsconfig.json                 The same setting, used only if tsconfig.json is missing
└── .env                          Supabase URL and anon key (not in git)
```

A folder name in brackets, like `(study)`, only groups files. It is not part of the address: `src/app/(study)/exams.jsx` opens with `/exams`.

A file that ends in `.web.js` or `.web.jsx` replaces the phone version in a browser.

## Where does my code go?

| I am writing | Folder |
|---|---|
| A new screen | `src/app/`, and add its name in `src/app/_layout.jsx` |
| UI of one feature | `src/components/<feature>/` |
| UI used by many features | `src/components/ui/` |
| Anything that calls Supabase or AI | `src/api/` |
| Something every screen must know | `src/context/` |
| Calculation with no UI and no database | `src/lib/study/` |

## Imports

Use `@/`, so the path stays the same from every folder:

```js
import Button from '@/components/ui/Button';
import { getTasks } from '@/api/tasks';
```

Files in `src/lib/study/` import each other with `./dates.js`, because the tests run in plain Node, which does not know `@/`.

## Naming

| Thing | Style | Example |
|---|---|---|
| Screen file | small letters with dash | `edit-profile.jsx` |
| Component file | capital first letter | `Button.jsx` |
| Function | verb first | `getTasks`, `addTask`, `deleteTask` |
| Query key | table name | `['tasks']` |

## Simple rules

- A screen does not call `supabase` directly. It uses `src/api/`.
- No color codes inside screens. Use `useTheme()` and `makeStyles()` from `src/context/settings.jsx`, so dark mode works.
- If a screen crosses about 250 lines, move a part to `src/components/`.
- Every screen handles 4 states: loading, empty, error and data.
