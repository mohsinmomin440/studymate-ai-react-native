# StudyMate AI (React Native)

An AI study companion for college students. Subjects, tasks, notes, flashcards, a focus timer and an AI tutor in one app. BCA Semester 6 project.

> **Status:** The code of Steps 1 to 6 is built. It is not checked on a real phone yet. See [PROJECT_STATUS.md](PROJECT_STATUS.md).

**The idea:** preparing for an exam is like a metro ride. A subject is a line, each chapter is a station, and the exam is the last station.

| Home | Subject | Focus |
|---|---|---|
| ![Home](design/v4/app/home.png) | ![Subject](design/v4/app/subject.png) | ![Focus](design/v4/app/focus.png) |

These images are from the app in a browser, with sample data.

## Planned features

- Subjects with chapters and progress
- Tasks with priority, due date and reminders
- Text and PDF notes with AI summary and questions
- AI flashcards with spaced repetition (SM-2)
- AI Guide chat for study doubts
- AI study planner
- Focus timer, streak and weekly stats
- Exam countdown
- Email, Google, GitHub and guest login

## Technology

| Part | Used |
|---|---|
| App | React Native, Expo, JavaScript |
| Navigation | Expo Router |
| Data loading | TanStack Query |
| Backend | Supabase (PostgreSQL, Auth, Storage, Edge Functions) |
| AI | Google Gemini, called only from the server |

## Documents

| File | What is inside |
|---|---|
| [PLAN.md](PLAN.md) | Full plan in one place |
| [PROJECT_STATUS.md](PROJECT_STATUS.md) | Where the project is right now |
| [TASKS.md](TASKS.md) | Step by step checklist |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | How the parts connect |
| [docs/PROJECT_STRUCTURE.md](docs/PROJECT_STRUCTURE.md) | Folders and naming rules |
| [docs/DATABASE.md](docs/DATABASE.md) | Tables, ER diagram, security |
| [docs/FEATURES.md](docs/FEATURES.md) | Every screen in detail |
| [docs/UI_DESIGN.md](docs/UI_DESIGN.md) | Colors, font, components |
| [docs/AI_FUNCTIONS.md](docs/AI_FUNCTIONS.md) | AI requests, replies and limits |
| [docs/SETUP.md](docs/SETUP.md) | Install, run, login setup, APK |
| [docs/TESTING.md](docs/TESTING.md) | Test cases |
| [docs/VIVA.md](docs/VIVA.md) | Viva questions and answers |

## License

**Copyright (c) 2026 Mohsinali Momin. All Rights Reserved.**

This is not open source. The code is public only for viewing. You may not copy, modify, customize, run, reuse, share or submit any part of it as your own work without written permission from the owner. Read the full terms in [LICENSE](LICENSE).
