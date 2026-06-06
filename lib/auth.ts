// Server-only lightweight auth: name + PIN, signed httpOnly cookie session.
// Fine for a private 2-person app. Secrets stay server-side; the PIN is peppered
// + hashed, and the session cookie is HMAC-signed so it can't be forged.
import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import type { Profile, User } from "./types";
import { getUser } from "./data";

export const SESSION_COOKIE = "wc_session";

function secret(): string {
  const s = process.env.SESSION_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!s) throw new Error("No SESSION_SECRET / SUPABASE_SERVICE_ROLE_KEY set");
  return s;
}

function hmac(input: string): string {
  return createHmac("sha256", secret()).update(input).digest("hex");
}

// PIN hash is peppered with the secret + slug so identical PINs differ per user.
export function hashPin(slug: string, pin: string): string {
  return hmac(`pin:${slug}:${pin}`);
}

export function verifyPin(slug: string, pin: string, hash: string): boolean {
  const a = Buffer.from(hashPin(slug, pin));
  const b = Buffer.from(hash);
  return a.length === b.length && timingSafeEqual(a, b);
}

// Session cookie value = "<slug>.<sig>"
export function makeSession(slug: Profile): string {
  return `${slug}.${hmac(`sess:${slug}`)}`;
}

export function verifySession(value: string | undefined): Profile | null {
  if (!value) return null;
  const dot = value.lastIndexOf(".");
  if (dot < 0) return null;
  const slug = value.slice(0, dot);
  const sig = value.slice(dot + 1);
  const expected = hmac(`sess:${slug}`);
  if (
    sig.length === expected.length &&
    timingSafeEqual(Buffer.from(sig), Buffer.from(expected))
  ) {
    return slug as Profile;
  }
  return null;
}

// Current logged-in user slug from the cookie (or null).
export async function getSessionSlug(): Promise<Profile | null> {
  const store = await cookies();
  return verifySession(store.get(SESSION_COOKIE)?.value);
}

// Current user (slug + name) from cookie + DB (or null).
export async function getCurrentUser(): Promise<User | null> {
  const slug = await getSessionSlug();
  if (!slug) return null;
  return getUser(slug);
}

export async function setSessionCookie(slug: Profile): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, makeSession(slug), {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365, // a year — personal app, stay logged in
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}
