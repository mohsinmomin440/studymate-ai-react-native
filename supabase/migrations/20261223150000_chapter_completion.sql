-- A chapter can be marked as finished. The React Native app uses this to move
-- the marker up the mountain. Old chapters start as not finished.
alter table public.chapters
  add column if not exists is_completed boolean not null default false;
