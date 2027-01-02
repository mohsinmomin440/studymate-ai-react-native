<div align="center">

![StudyMate AI: your exam is the last station](docs/images/banner.png)

# StudyMate AI

**An AI study app for Android that shows how ready you are for your exam, and what to study next.**

[![Release](https://img.shields.io/github/v/release/mohsinmomin440/studymate-ai-react-native?include_prereleases&color=5C8BD7)](https://github.com/mohsinmomin440/studymate-ai-react-native/releases)
[![CI](https://github.com/mohsinmomin440/studymate-ai-react-native/actions/workflows/ci.yml/badge.svg)](https://github.com/mohsinmomin440/studymate-ai-react-native/actions/workflows/ci.yml)
![Expo SDK 58](https://img.shields.io/badge/Expo-SDK%2058-0B0E16?logo=expo)
![React Native](https://img.shields.io/badge/React%20Native-0.88-5C8BD7?logo=react)
![Supabase](https://img.shields.io/badge/Supabase-backend-3ECF8E?logo=supabase&logoColor=white)

[**Download the APK**](https://github.com/mohsinmomin440/studymate-ai-react-native/releases) · [Features](#features) · [How it works](#how-it-works) · [Documents](#documents)

</div>

## The idea

Preparing for an exam is like a metro ride. A subject is a line, each chapter is a station, and the exam is the last station. The train on the Home screen shows where you are.

| Home | Subject | Focus | Stats |
|---|---|---|---|
| ![Home screen with the train and readiness score](design/v6/app/home-dark.png) | ![Chapters as metro stations](design/v6/app/subject-dark.png) | ![Focus timer](design/v6/app/focus-dark.png) | ![Study stats and heatmap](design/v6/app/stats-dark.png) |

<details>
<summary>Light mode</summary>

| Home | Subject | Focus | Stats |
|---|---|---|---|
| ![Home, light](design/v6/app/home.png) | ![Subject, light](design/v6/app/subject.png) | ![Focus, light](design/v6/app/focus.png) | ![Stats, light](design/v6/app/stats.png) |

</details>

These images are from the app in a browser, with sample data.

## Features

**Know where you stand**
- **Readiness score** from 0 to 100, made from chapters, remembered flashcards and study time
- **Exam day forecast:** your score on the exam day if you stop now
- **Best next step:** the task that adds the most points for each minute

**Learn with AI**
- Summary and key points from your text or PDF notes, and answers that come only from that note
- Flashcards made from a note or a topic
- Notes from a photo of a page, and chapters from a photo of the syllabus
- AI Guide chat for study doubts, and an AI study planner

**Remember and stay on track**
- Spaced repetition (SM-2), weak card practice and a memory curve
- An exam route that spreads the open chapters over the days you have left
- Focus timer, streak, 12-week heatmap and study insights
- Tasks with reminders, exam countdown, search, dark mode and fingerprint lock

## Try it

1. Download the APK from [Releases](https://github.com/mohsinmomin440/studymate-ai-react-native/releases) on an Android phone.
2. Open it and allow the installation.
3. Continue as a guest, or log in with email, Google or GitHub.

This is a beta. See [PROJECT_STATUS.md](PROJECT_STATUS.md) for what is tested. Found a problem? [Open an issue](https://github.com/mohsinmomin440/studymate-ai-react-native/issues).

## How it works

```mermaid
flowchart LR
    App[React Native app] --> Auth[Supabase Auth]
    App --> DB[(PostgreSQL with RLS)]
    App --> Fn[Edge Functions]
    Fn --> Gemini[Google Gemini]
    Fn --> DB
```

The Gemini key stays on the server. Row Level Security keeps the data of each student separate, and the AI functions have usage limits.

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

If you like the idea, a star helps other students find it.

## License

**Copyright (c) 2026 Mohsinali Momin. All Rights Reserved.**

This is not open source. The code is public only for viewing. You may not copy, modify, customize, run, reuse, share or submit any part of it as your own work without written permission from the owner. Read the full terms in [LICENSE](LICENSE).

The official APK from this repository's Releases page may be installed for personal use. Everything else in the license stays the same.
