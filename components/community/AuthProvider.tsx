"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { User } from "firebase/auth";
import type { PublicProfile } from "@/backend/lib/schema";
import { clientAuth } from "@/lib/firebase-client";

type AuthState = {
  user: User | null; profile: PublicProfile | null; loading: boolean; error: string;
  token: () => Promise<string>; refreshProfile: () => Promise<void>; logout: () => Promise<void>;
};
const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null), [profile, setProfile] = useState<PublicProfile | null>(null);
  const [loading, setLoading] = useState(true), [error, setError] = useState("");
  const token = useCallback(async () => {
    const auth = await clientAuth();
    if (!auth.currentUser) throw new Error("Sign in to continue.");
    return auth.currentUser.getIdToken();
  }, []);
  const refreshProfile = useCallback(async () => {
    const auth = await clientAuth(), current = auth.currentUser;
    if (!current) { setProfile(null); return; }
    const response = await fetch("/api/platform/profile", { cache: "no-store", headers: { Authorization: `Bearer ${await current.getIdToken()}` } });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Unable to load your account.");
    if (auth.currentUser === current) setProfile(data.profile ?? null);
  }, []);
  useEffect(() => {
    let cancelled = false;
    let revision = 0;
    let previousVerifiedUserId: string | undefined;
    let unsubscribe: (() => void) | undefined;
    void clientAuth().then((auth) => {
      if (cancelled) return;
      unsubscribe = auth.onIdTokenChanged((next) => {
        const currentRevision = ++revision;
        const verifiedUserId = next?.emailVerified ? next.uid : undefined;
        const changedUser = verifiedUserId !== previousVerifiedUserId;
        previousVerifiedUserId = verifiedUserId;
        setUser(next);
        setError("");
        if (changedUser) setProfile(null);
        if (!verifiedUserId) {
          setLoading(false);
          return;
        }
        if (changedUser) setLoading(true);
        void refreshProfile().catch((reason) => {
          if (!cancelled && currentRevision === revision) {
            setError(reason instanceof Error ? reason.message : "Unable to load your account.");
          }
        }).finally(() => {
          if (!cancelled && currentRevision === revision) setLoading(false);
        });
      });
    }).catch((reason) => {
      if (!cancelled) {
        setError(reason instanceof Error ? reason.message : "Account access is unavailable.");
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, [refreshProfile]);
  const value = useMemo<AuthState>(() => ({ user, profile, loading, error, token, refreshProfile, logout: async () => (await clientAuth()).signOut() }), [user, profile, loading, error, token, refreshProfile]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useMember() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useMember must be used inside AuthProvider.");
  return value;
}
