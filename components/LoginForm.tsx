"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { loginAction } from "@/app/actions";
import type { Profile } from "@/lib/types";

export function LoginForm({
  users,
}: {
  users: { slug: Profile; name: string; hasPin: boolean }[];
}) {
  const router = useRouter();
  const [slug, setSlug] = useState<Profile | null>(null);
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const selected = users.find((u) => u.slug === slug);

  function submit() {
    if (!slug) return;
    setError(null);
    start(async () => {
      const res = await loginAction(slug, pin);
      if (res.ok) {
        router.push("/");
        router.refresh();
      } else {
        setError(res.error ?? "Login failed");
        setPin("");
      }
    });
  }

  if (!slug) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-muted">Who&apos;s training?</p>
        {users.map((u) => (
          <button
            key={u.slug}
            onClick={() => setSlug(u.slug)}
            className="w-full rounded-xl border border-border bg-surface px-4 py-4 text-left text-lg font-semibold"
          >
            {u.name}
            {!u.hasPin ? (
              <span className="ml-2 text-xs font-normal text-accent">
                set your PIN
              </span>
            ) : null}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <button
        onClick={() => {
          setSlug(null);
          setPin("");
          setError(null);
        }}
        className="text-xs text-muted underline"
      >
        ← not {selected?.name}?
      </button>

      <div>
        <p className="mb-1 text-lg font-semibold">{selected?.name}</p>
        <p className="text-sm text-muted">
          {selected?.hasPin ? "Enter your 4-digit PIN" : "Create a 4-digit PIN"}
        </p>
      </div>

      <input
        autoFocus
        type="password"
        inputMode="numeric"
        pattern="\d*"
        maxLength={4}
        value={pin}
        onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
        onKeyDown={(e) => e.key === "Enter" && pin.length === 4 && submit()}
        placeholder="• • • •"
        className="w-full rounded-xl border border-border bg-surface px-4 py-4 text-center text-2xl tracking-[0.5em] outline-none focus:border-accent"
      />

      {error ? <p className="text-sm text-danger">{error}</p> : null}

      <button
        onClick={submit}
        disabled={pending || pin.length !== 4}
        className="w-full rounded-xl bg-accent py-3 font-semibold text-black disabled:opacity-40"
      >
        {pending ? "…" : selected?.hasPin ? "Sign in" : "Set PIN & sign in"}
      </button>
    </div>
  );
}
