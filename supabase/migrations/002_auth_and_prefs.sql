-- Migration 002 — per-user auth (name + PIN), per-exercise preferences, weight log
-- Run this in the Supabase SQL editor AFTER schema.sql. Idempotent / safe to re-run.

-- ---------------------------------------------------------------------------
-- users: the two people. PIN is set on first login (pin_hash starts NULL).
-- ---------------------------------------------------------------------------
create table if not exists users (
  slug        text primary key,            -- 'tom' | 'kris'
  name        text not null,
  pin_hash    text,                          -- set on first login
  created_at  timestamptz not null default now()
);

insert into users (slug, name) values
  ('tom', 'Tom'),
  ('kris', 'Kris')
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------------
-- exercise_feedback: a growing per-person like/dislike log per exercise.
-- This is what biases generation (favor liked, avoid disliked).
-- ---------------------------------------------------------------------------
create table if not exists exercise_feedback (
  id            uuid primary key default gen_random_uuid(),
  user_slug     text not null references users(slug) on delete cascade,
  exercise_name text not null,
  rating        int not null,                -- 1 = like, -1 = dislike
  updated_at    timestamptz not null default now()
);

-- one row per (user, exercise) regardless of casing/whitespace
create unique index if not exists exercise_feedback_user_name_idx
  on exercise_feedback (user_slug, lower(trim(exercise_name)));

-- ---------------------------------------------------------------------------
-- logs already exist (workout_id, profile, exercise_name, weight, reps...).
-- 'profile' holds the user slug. Add an index for fast "last weight used"
-- lookups across all workouts for a user+exercise.
-- ---------------------------------------------------------------------------
create index if not exists logs_user_exercise_idx
  on logs (profile, exercise_name, created_at desc);

-- RLS on (service role bypasses; no public policies = anon key blocked)
alter table users enable row level security;
alter table exercise_feedback enable row level security;
