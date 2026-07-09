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
}

function toAuthUser(u: User): AuthUser {
  const name =
    u.displayName ||
    u.email?.split("@")[0] ||
    "Student";
  const initials = name
    .split(/\s+/)
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return {
    uid: u.uid,
    email: u.email,
    displayName: name,
    photoURL: u.photoURL,
    initials: initials || "U",
  };
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,
  initialized: false,

  init: () => {
    if (useAuthStore.getState().initialized) {
      // already listening; just ensure loading reflects current state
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

  signOut: async () => {
    const u = useAuthStore.getState().user;
    // Guest users have no Firebase session — just clear local state.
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
