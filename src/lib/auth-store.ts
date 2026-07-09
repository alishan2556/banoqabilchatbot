"use client";

import { create } from "zustand";
import {
  onAuthStateChanged,
  signOut as fbSignOut,
  type User,
} from "firebase/auth";
import { auth } from "./firebase";

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  initials: string;
}

interface AuthState {
  user: AuthUser | null;
  loading: boolean; // true until first auth-state callback resolves
  initialized: boolean;
  init: () => () => void;
  signOut: () => Promise<void>;
  setUser: (u: AuthUser | null) => void;
  signInAsGuest: () => void;
  updateLocalPhoto: (dataUrl: string | null) => void;
}

const PHOTO_KEY_PREFIX = "bq-photo:";

/** Read a locally-stored profile photo for a given user UID. */
function getLocalPhoto(uid: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(PHOTO_KEY_PREFIX + uid);
  } catch {
    return null;
  }
}

/** Store/remove a profile photo locally for a given user UID. */
function setLocalPhoto(uid: string, dataUrl: string | null) {
  if (typeof window === "undefined") return;
  try {
    if (dataUrl) {
      localStorage.setItem(PHOTO_KEY_PREFIX + uid, dataUrl);
    } else {
      localStorage.removeItem(PHOTO_KEY_PREFIX + uid);
    }
  } catch {
    // localStorage might be full (base64 images are large); ignore silently.
  }
}

function computeInitials(name: string): string {
  return (
    name
      .split(/\s+/)
      .map((p) => p[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase() || "U"
  );
}

function toAuthUser(u: User): AuthUser {
  const name = u.displayName || u.email?.split("@")[0] || "Student";
  // Use locally-stored photo if available; otherwise fall back to Firebase photoURL
  // (Google sign-in provides a real URL that works).
  const localPhoto = getLocalPhoto(u.uid);
  return {
    uid: u.uid,
    email: u.email,
    displayName: name,
    photoURL: localPhoto || u.photoURL,
    initials: computeInitials(name),
  };
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  loading: true,
  initialized: false,

  init: () => {
    if (useAuthStore.getState().initialized) {
      return () => {};
    }
    set({ initialized: true, loading: true });
    const unsub = onAuthStateChanged(auth, (u) => {
      set({
        user: u ? toAuthUser(u) : null,
        loading: false,
      });
    });
    return unsub;
  },

  setUser: (u) => set({ user: u, loading: false }),

  signInAsGuest: () =>
    set({
      user: {
        uid: "guest-" + Math.random().toString(36).slice(2),
        email: null,
        displayName: "Guest Student",
        photoURL: null,
        initials: "GS",
      },
      loading: false,
    }),

  /** Update the locally-stored profile photo (not sent to Firebase, which has
   *  a length limit on photoURL). Persists to localStorage keyed by UID. */
  updateLocalPhoto: (dataUrl) => {
    const u = get().user;
    if (!u) return;
    setLocalPhoto(u.uid, dataUrl);
    set({
      user: { ...u, photoURL: dataUrl || null },
    });
  },

  signOut: async () => {
    const u = get().user;
    // Guest users have no Firebase session - just clear local state.
    if (u && u.uid.startsWith("guest-")) {
      set({ user: null });
      return;
    }
    try {
      await fbSignOut(auth);
    } finally {
      set({ user: null });
    }
  },
}));
