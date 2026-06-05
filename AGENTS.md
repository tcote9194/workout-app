<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

Note: in Next 16, dynamic route `params` is a Promise — `await params` before use.
<!-- END:nextjs-agent-rules -->

# Workout Coach — project guide

Personal full-body workout programming app in trainer **Mike's** style, for **Tom** (home gym, Mon/Fri) and partner **Kris** (Kris's gym, Wed). Installable PWA, fully free stack.

## Stack
- Next.js 16 (App Router) + React 19 + Tailwind 4. Server Components for reads, Server Actions (`app/actions.ts`) for writes, one Route Handler (`app/api/generate`) for generation.
- **Supabase** Postgres — accessed server-only via the **service-role** key (`lib/supabase/server.ts`). RLS is on with no anon policies; the public anon key is never used. Schema + seed in `supabase/schema.sql`.
- **Gemini** (`@google/genai`, `gemini-2.5-flash`) with structured JSON output (`lib/gemini.ts`).

## The programming brain
`lib/prompt.ts` encodes Mike's system (full source: `docs/trainer-context.md`). Key rules baked in:
- Fixed session shape: dynamic warm-up → 2-3 working blocks (each with a 1-line sequencing note) → conditioning finisher (treadmill at home, rower at Kris's).
- **Shared-equipment rule (home + partner present):** one adjustable DB + one KB shared simultaneously, so blocks must rotate stations (DB / KB / TRX / bands / bodyweight) — exercises get a `station` tag.
- Full-body always, anchor-movement pool, 4-week progressive overload, contrasting weekly themes, instant constraint swaps (wrist/chest soreness, pre-drive, solo).
- Likes/dislikes feed back into generation via `getTasteSignals()` in `lib/data.ts`.

## Data model (`lib/types.ts`)
`gyms` (editable equipment), `weeks`, `workouts` (the `plan` jsonb is the generated structure), `feedback` (per-profile 👍/👎), `logs` (weights/reps).

## Conventions
- All DB access goes through `lib/data.ts`. Never import `lib/supabase/server` or `lib/gemini` into a client component (`server-only` guards this).
- Profile (`tom`/`kris`) is client-side (localStorage) via `components/ProfileProvider`; client components pass it into actions.
- Demo links: `demoLink()` builds a YouTube *search* URL — never a guessed specific video.
- Icons: regenerate with `node scripts/gen-icons.mjs`.

Setup steps for the user: `SETUP.md`.

