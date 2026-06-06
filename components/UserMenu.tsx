"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { logoutAction } from "@/app/actions";

export function UserMenu({ name }: { name: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();

  const logout = () =>
    start(async () => {
      await logoutAction();
      router.push("/login");
      router.refresh();
    });

  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="rounded-full border border-border bg-surface-2 px-3 py-1 font-medium">
        {name}
      </span>
      <button
        onClick={logout}
        disabled={pending}
        className="text-xs text-muted underline disabled:opacity-50"
      >
        {pending ? "…" : "Sign out"}
      </button>
    </div>
  );
}
