# Database

Supabase PostgreSQL. These tables already exist and are shared with the Flutter version, so the same account shows the same data in both apps.

## ER diagram

```mermaid
erDiagram
    PROFILES ||--o{ SUBJECTS : owns
    PROFILES ||--o{ TASKS : has
    PROFILES ||--o{ EXAMS : has
    PROFILES ||--o{ DOCUMENTS : owns
    PROFILES ||--o{ FLASHCARD_DECKS : has
    PROFILES ||--o{ STUDY_SESSIONS : logs
    PROFILES ||--o{ STUDY_PLANS : has
    PROFILES ||--o{ AI_CONVERSATIONS : has
    SUBJECTS ||--o{ CHAPTERS : contains
    SUBJECTS |o--o{ TASKS : groups
    SUBJECTS |o--o{ EXAMS : groups
    SUBJECTS |o--o{ DOCUMENTS : groups
    SUBJECTS |o--o{ FLASHCARD_DECKS : groups
    SUBJECTS |o--o{ STUDY_SESSIONS : groups
    DOCUMENTS ||--o{ DOCUMENT_CHUNKS : "split into"
    DOCUMENTS ||--o| DOCUMENT_SUMMARIES : has
    FLASHCARD_DECKS ||--o{ FLASHCARDS : contains
    FLASHCARDS ||--o{ FLASHCARD_REVIEWS : has
    STUDY_PLANS ||--o{ STUDY_PLAN_ITEMS : contains
    AI_CONVERSATIONS ||--o{ AI_MESSAGES : contains
```

## Tables

Every table has a `uuid` primary key called `id` and a `created_at` time. Only the columns the app uses are listed.

### profiles
Created automatically when a student signs up. `id` is the same as the login user id.

| Column | Type | Note |
|---|---|---|
| email, full_name | text | |
| avatar_url, bio | text | |
| college, course | text | |
| semester | smallint | 1 to 12 |
| daily_study_target_minutes | integer | 15 to 720, default 120 |
| weekly_study_goal_hours | integer | 1 to 120, default 14 |

### subjects
| Column | Type | Note |
|---|---|---|
| owner_id | uuid | FK to profiles |
| name | text | 1 to 140 letters |
| color_hex | bigint | Color stored as a number |
| icon_name | text | Default `book` |

### chapters
| Column | Type | Note |
|---|---|---|
| subject_id | uuid | FK to subjects |
| owner_id | uuid | FK to profiles |
| title | text | 1 to 180 letters |
| order_index | integer | Order in the list |
| **is_completed** | boolean | Added by the React Native app. Moves the marker on the metro line |

### tasks
| Column | Type | Note |
|---|---|---|
| user_id | uuid | FK to profiles |
| subject_id | uuid | Can be empty |
| title, description | text | |
| priority | enum | low, medium, high |
| due_at | timestamptz | |
| is_completed, completed_at | boolean, timestamptz | |
| recurrence_rule | text | none, daily, weekly |
| reminder_enabled | boolean | |

### exams
| Column | Type | Note |
|---|---|---|
| user_id, subject_id | uuid | |
| title, subject_name | text | Both required |
| exam_at | timestamptz | |
| location | text | |
| reminder_enabled | boolean | |

### documents
Text notes and PDFs.

| Column | Type | Note |
|---|---|---|
| owner_id, subject_id | uuid | |
| title | text | 1 to 240 letters |
| doc_type | text | note, pdf, image |
| body_text | text | Text note |
| extracted_text | text | Text taken from a PDF |
| storage_path | text | File place in Storage |

### document_chunks
`document_id`, `owner_id`, `chunk_index`, `content`, `embedding vector(768)`. Used for AI answers.

### document_summaries
`document_id` (unique), `owner_id`, `summary_text`, `key_points` (jsonb). One summary for each note.

### flashcard_decks
`user_id`, `subject_id`, `title`, `description`.

### flashcards
| Column | Type | Note |
|---|---|---|
| deck_id, user_id | uuid | |
| front_text, back_text | text | |
| repetitions | integer | Correct answers in a row |
| interval_days | integer | Days until next review |
| ease_factor | numeric | Starts at 2.5, never below 1.3 |
| next_review_at | timestamptz | |

### flashcard_reviews
`flashcard_id`, `user_id`, `rating`, `reviewed_at`. Buttons are saved as: Again = `difficult`, Good = `medium`, Easy = `easy`.

### study_sessions
`user_id`, `subject_id`, `mode` (pomodoro), `duration_minutes` (1 to 600), `started_at`, `ended_at`. Streak and stats are calculated from this table.

### study_plans
`user_id`, `title`, `horizon` (daily, weekly), `daily_hours`, `is_confirmed`.

### study_plan_items
`study_plan_id`, `user_id`, `subject_id`, `day_label`, `time_range`, `title`, `session_type` (study, revision, break, recovery), `duration_minutes`, `is_completed`, `order_index`.

### ai_conversations
`user_id`, `subject_id`, `title`, `explanation_mode` (beginner, detailed, step_by_step, examples).

### ai_messages
`conversation_id`, `user_id`, `sender` (user, assistant), `content`, `follow_ups` (jsonb).

### ai_usage_logs
Written only by the server. Used to count AI requests for the limits.

## Change made for this app

```sql
alter table public.chapters
  add column if not exists is_completed boolean not null default false;
```

Old rows get `false`, so nothing existing breaks. The student approved it, and it was applied to the live database on 23 December 2026.

## Storage

| Bucket | Used for | Max size | Path |
|---|---|---|---|
| `documents` | PDF notes | 20 MB | `<user id>/<file>` |
| `avatars` | Profile photos | 5 MB | `<user id>/<file>` |

Both are private.

## Security (RLS)

Row Level Security is a rule inside the database: a student can read and change only their own rows. Even if the app has a bug, the database does not return another student's data.

```sql
-- the idea behind each policy
using (user_id = auth.uid())
```

## Normalization

- **1NF:** each column holds one value. Chapters are separate rows, not a list inside a subject.
- **2NF:** every table has a single-column primary key, so partial dependency cannot happen.
- **3NF:** details are kept in their own table and linked by id.
- **Known exceptions:** `exams.subject_name` repeats the subject name so the exam still makes sense after a subject is deleted. `key_points` and `follow_ups` are JSON lists because they are always read together.
