"use client";
import type { Auth } from "firebase/auth";

let preparation: Promise<Auth> | undefined;

export function clientAuth() {
  if (preparation) return preparation;
  preparation = (async () => {
    const config = {
      apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
      authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    };
    if (!config.apiKey || !config.authDomain || !config.projectId) throw new Error("Public account access is not configured yet.");
    const [{ getApps, initializeApp }, { browserLocalPersistence, connectAuthEmulator, getAuth, setPersistence }] =
      await Promise.all([import("firebase/app"), import("firebase/auth")]);
    const app = getApps()[0] ?? initializeApp(config);
    const auth = getAuth(app);
    if (process.env.NODE_ENV !== "production" && process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_URL) {
      connectAuthEmulator(auth, process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_URL, { disableWarnings: true });
    }
    await setPersistence(auth, browserLocalPersistence);
    return auth;
  })();
  return preparation;
}
