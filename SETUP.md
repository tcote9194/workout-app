# Setup — Workout Coach (≈10 minutes, all free)

Three free accounts: **Supabase** (database), **Gemini** (workout generation), **Vercel** (hosting). You already have a Google account for Gemini.

---

## 1. Supabase (database) — ~4 min

1. Go to <https://supabase.com> → **Start your project** → sign in with GitHub/Google.
2. **New project**. Name it `workout-coach`, set a database password (save it somewhere), pick the closest region. Wait ~2 min for it to provision.
3. Left sidebar → **SQL Editor** → **New query**. Open `supabase/schema.sql` from this repo, copy the whole thing, paste, click **Run**. You should see "Success". This creates the tables and seeds your two gyms. Then run each file in `supabase/migrations/` the same way, in order (e.g. `002_auth_and_prefs.sql` adds users/login, per-exercise likes, and weight tracking).
4. Left sidebar → **Project Settings** (gear) → **API keys** (or **Data API**). Copy two things:
   - **Project URL** → goes in `SUPABASE_URL`
   - **service_role** secret key → goes in `SUPABASE_SERVICE_ROLE_KEY`
     (It's under "Project API keys". The `service_role` key is secret — never put it in client code. This app only uses it server-side.)

## 2. Gemini (workout brain) — ~2 min

1. Go to <https://aistudio.google.com/apikey> and sign in with your **personal Google account**.
2. **Create API key** → copy it → goes in `GEMINI_API_KEY`.
   - Free tier is plenty for personal use (generous daily limit on `gemini-2.5-flash`).

## 3. Local env — ~1 min

1. In the project folder, copy `.env.local.example` to `.env.local`.
2. Paste your three values in.
3. Run it:
   ```
   npm install
   npm run dev
   ```
   Open <http://localhost:3000>. Generate a workout to confirm everything's wired.

## 4. Host it + put it on your phone (Vercel) — ~3 min

1. Push this repo to GitHub (private is fine).
2. Go to <https://vercel.com> → sign in with GitHub → **Add New Project** → import this repo.
3. In **Environment Variables**, add the same three keys (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`).
4. **Deploy**. You get a URL like `workout-coach.vercel.app`.
5. On your iPhone: open that URL in **Safari** → Share → **Add to Home Screen**. On Android: open in Chrome → menu → **Install app**.
   - Now it has an icon and opens fullscreen like a real app. Tell Kris to do the same on his phone — you share the same data.

---

### Notes
- **Login**: each person picks their name and sets a 4-digit PIN on first sign-in (Tom / Kris). After that it stays signed in on that device; **Sign out** (top-right) to switch people. Likes/dislikes and logged weights are tracked per person.
- **Per-exercise likes**: 👍/👎 each exercise inside a workout. Liked ones get favored and disliked ones avoided in future generations; see them all under the **Likes** tab.
- **Weights**: log weight × reps per exercise; it shows your last weight as a reference next time.
- **Editing equipment**: the **Gyms** tab. Generation only ever uses gear marked available.
- **Costs**: $0. Supabase free tier, Gemini free tier, Railway/Vercel free tier all cover personal use.
