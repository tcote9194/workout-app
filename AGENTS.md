<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

Note: in Next 16, dynamic route `params` is a Promise — `await params` before use.
<!-- END:nextjs-agent-rules -->

# Workout Coach — project guide

Personal full-body workout programming app. The in-app coach persona is **Spartan** (no real trainer name in the product). For **Tom** (home gym, Mon/Fri) and partner **Kris** (Kris's gym, Wed). Installable PWA, fully free stack.

## Stack
- Next.js 16 (App Router) + React 19 + Tailwind 4. Server Components for reads, Server Actions (`app/actions.ts`) for writes, one Route Handler (`app/api/generate`) for generation.
- **Supabase** Postgres — accessed server-only via the **service-role / secret** key (`lib/supabase/server.ts`). RLS is on with no anon policies; the public anon key is never used. Schema in `supabase/schema.sql`, later changes in `supabase/migrations/`.
- **Gemini** (`@google/genai`, `gemini-2.5-flash`) with structured JSON output (`lib/gemini.ts`).

## Auth (lightweight, name + PIN)
- Two users (`tom`/`kris`) in the `users` table; PIN set on first login, peppered + hashed in `lib/auth.ts`. Signed httpOnly cookie session (`wc_session`); secret = `SESSION_SECRET` or falls back to `SUPABASE_SERVICE_ROLE_KEY`.
- `proxy.ts` (Next 16 proxy/middleware convention) redirects unauthenticated requests to `/login` (presence check); server code verifies the HMAC via `getCurrentUser()`/`getSessionSlug()`.
- Actions/pages derive the current user server-side from the cookie — never trust a client-passed profile.

## The programming brain
`lib/prompt.ts` encodes the Spartan system (full source: `docs/trainer-context.md`). Key rules baked in:
- Fixed session shape: dynamic warm-up → 2-3 working blocks (each with a 1-line sequencing note) → conditioning finisher (treadmill at home, rower at Kris's).
- **Shared-equipment rule (home + partner present):** one adjustable DB + one KB shared simultaneously, so blocks must rotate stations (DB / KB / TRX / bands / bodyweight) — exercises get a `station` tag.
- Full-body always; anchor list is **favorites, not a whitelist** (invent/vary freely within equipment); 4-week progressive overload; contrasting weekly themes (last theme auto-pulled via `getLatestWorkoutTheme()`); instant constraint swaps.
- Per-user liked/disliked exercises feed generation via `getTasteSignals()` in `lib/data.ts`.

## Data model (`lib/types.ts`)
`users` (name + pin_hash), `gyms` (editable equipment), `workouts` (the `plan` jsonb is the generated structure), `exercise_feedback` (per-user, per-exercise 👍/👎 — the growing like log), `logs` (per-user weight × reps per exercise; last weight surfaced as a hint).

## Conventions
- All DB access goes through `lib/data.ts`. Never import `lib/supabase/server`, `lib/gemini`, or `lib/auth` into a client component (`server-only` guards this). Client components call server actions instead.
- Per-exercise UI (rating + weight) is `components/ExerciseRow.tsx`; state comes from `getWorkoutExerciseState()`.
- Demo links: `demoLink()` builds a YouTube *search* URL — never a guessed specific video.
- Icons: regenerate with `node scripts/gen-icons.mjs`.

Setup steps for the user: `SETUP.md`.

