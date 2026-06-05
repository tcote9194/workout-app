"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { Profile } from "@/lib/types";

interface Ctx {
  profile: Profile;
  setProfile: (p: Profile) => void;
}

const ProfileContext = createContext<Ctx>({
  profile: "tom",
  setProfile: () => {},
});

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfileState] = useState<Profile>("tom");

  useEffect(() => {
    const saved = localStorage.getItem("profile") as Profile | null;
    if (saved === "tom" || saved === "kris") setProfileState(saved);
  }, []);

  const setProfile = (p: Profile) => {
    setProfileState(p);
    localStorage.setItem("profile", p);
  };

  return (
    <ProfileContext.Provider value={{ profile, setProfile }}>
      {children}
    </ProfileContext.Provider>
  );
}

export const useProfile = () => useContext(ProfileContext);

export function ProfileSwitch() {
  const { profile, setProfile } = useProfile();
  return (
    <div className="flex items-center gap-1 rounded-full border border-border bg-surface-2 p-1 text-sm">
      {(["tom", "kris"] as Profile[]).map((p) => (
        <button
          key={p}
          onClick={() => setProfile(p)}
          className={`rounded-full px-3 py-1 capitalize transition ${
            profile === p
              ? "bg-accent text-black font-semibold"
              : "text-muted"
          }`}
        >
          {p}
        </button>
      ))}
    </div>
  );
}
