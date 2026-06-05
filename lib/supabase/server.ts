// Server-only Supabase client using the service-role key.
// This bypasses RLS and must NEVER be imported into a client component.
import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Loose client type: we don't generate Supabase DB types for this small app, so
// payloads/rows are untyped here. Shapes are enforced via lib/types.ts at the
// call sites instead.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type LooseClient = SupabaseClient<any, any, any>;

let cached: LooseClient | null = null;

export function supabaseAdmin(): LooseClient {
  if (!url || !serviceKey) {
    throw new Error(
      "Supabase env missing. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local",
    );
  }
  if (!cached) {
    cached = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return cached;
}

export function supabaseConfigured(): boolean {
  return Boolean(url && serviceKey);
}
