-- Workout Coach — Supabase schema
-- Run this in the Supabase SQL editor (Dashboard → SQL Editor → New query → paste → Run).
-- Safe to re-run: uses "if not exists" and idempotent seeds.

-- ---------------------------------------------------------------------------
-- Extensions
-- ---------------------------------------------------------------------------
create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- gyms: a training location with its own editable equipment list
-- ---------------------------------------------------------------------------
create table if not exists gyms (
  id          uuid primary key default gen_random_uuid(),
  slug        text unique not null,          -- 'home' | 'kris'
  name        text not null,
  -- which weekdays this gym is used (0=Sun..6=Sat); home=Mon/Fri, kris=Wed
  weekdays    int[] not null default '{}',
  -- 'treadmill' | 'rower' — finisher cardio modality available here
  cardio      text not null default 'treadmill',
  -- true when partners share single adjustable DB + KB simultaneously
  shared_db_kb boolean not null default false,
  equipment   jsonb not null default '[]',   -- [{name, available:true, note}]
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- weeks: a (optionally multi-week) training block with a theme
-- ---------------------------------------------------------------------------
create table if not exists weeks (
  id           uuid primary key default gen_random_uuid(),
  label        text,                          -- e.g. "Week of Jun 9"
  theme        text,                          -- the weekly theme used to contrast prior week
  week_number  int not null default 1,        -- position within a 4-week progressive block
  block_id     uuid,                          -- groups weeks 1-4 of a progressive block
  partner_present boolean not null default true,
  constraints_note text,                      -- injuries/soreness/pre-drive flags for the week
  created_at   timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- workouts: one generated session (a single day)
-- ---------------------------------------------------------------------------
create table if not exists workouts (
  id          uuid primary key default gen_random_uuid(),
  week_id     uuid references weeks(id) on delete set null,
  gym_id      uuid references gyms(id) on delete set null,
  weekday     int,                            -- 1=Mon, 3=Wed, 5=Fri
  date        date,
  theme       text,
  title       text,                           -- "Monday — Tempo & Tension"
  -- full structured plan from the generator (warmup, blocks, finisher, rationale)
  plan        jsonb not null,
  -- short text: why this session was built this way / how it primes the next
  rationale   text,
  source      text not null default 'generated', -- 'generated' | 'trainer' | 'manual'
  status      text not null default 'planned',   -- 'planned' | 'done' | 'skipped'
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- feedback: thumbs up/down + notes per workout (feeds future generations)
-- ---------------------------------------------------------------------------
create table if not exists feedback (
  id          uuid primary key default gen_random_uuid(),
  workout_id  uuid references workouts(id) on delete cascade,
  profile     text not null default 'tom',   -- 'tom' | 'kris'
  rating      int,                            -- 1 = up, -1 = down, 0 = neutral
  notes       text,
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- logs: actual performance per exercise (weights/reps done)
-- ---------------------------------------------------------------------------
create table if not exists logs (
  id            uuid primary key default gen_random_uuid(),
  workout_id    uuid references workouts(id) on delete cascade,
  profile       text not null default 'tom',
  block_index   int,                          -- which block in the plan
  exercise_name text not null,
  set_index     int,
  weight        numeric,
  reps          int,
  done          boolean not null default false,
  notes         text,
  created_at    timestamptz not null default now()
);

create index if not exists logs_workout_idx on logs(workout_id);
create index if not exists workouts_date_idx on workouts(date desc);
create index if not exists feedback_workout_idx on feedback(workout_id);

-- ---------------------------------------------------------------------------
-- RLS: this is a private personal app accessed only via the server (service
-- role key, which bypasses RLS). We enable RLS and add NO anon policies, so the
-- public anon key cannot read/write directly. All access goes through Next.js
-- server routes using the service-role key.
-- ---------------------------------------------------------------------------
alter table gyms     enable row level security;
alter table weeks    enable row level security;
alter table workouts enable row level security;
alter table feedback enable row level security;
alter table logs     enable row level security;

-- ---------------------------------------------------------------------------
-- Seed: the two known gyms with their equipment (from the trainer spec).
-- Editable later in the app. Re-running updates equipment to these defaults
-- only if the gym does not already exist.
-- ---------------------------------------------------------------------------
insert into gyms (slug, name, weekdays, cardio, shared_db_kb, equipment)
values
  ('home', 'Home Gym', '{1,5}', 'treadmill', true, '[
    {"name":"Adjustable dumbbells (to 80 lb)","available":true},
    {"name":"Adjustable kettlebell (to 40 lb)","available":true},
    {"name":"Adjustable bench","available":true},
    {"name":"TRX","available":true},
    {"name":"Valslides / bell slides","available":true},
    {"name":"Resistance bands","available":true},
    {"name":"Heel lifts","available":true},
    {"name":"Stability ball","available":true},
    {"name":"Treadmill","available":true}
  ]'::jsonb),
  ('kris', 'Kris''s Gym', '{3}', 'rower', false, '[
    {"name":"Barbell + bench press setup","available":true},
    {"name":"Adjustable dumbbells (to 50 lb)","available":true},
    {"name":"Single kettlebells (to 60 lb)","available":true},
    {"name":"Free weight plates (5-45 lb)","available":true},
    {"name":"TRX","available":true},
    {"name":"Stability ball","available":true},
    {"name":"Rower","available":true},
    {"name":"Slam / med ball","available":true},
    {"name":"Treadmill","available":true},
    {"name":"Landmine","available":true},
    {"name":"Cable machine / lat pulldown","available":true}
  ]'::jsonb)
on conflict (slug) do nothing;
