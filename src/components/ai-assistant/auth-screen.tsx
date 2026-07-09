"use client";

import { useState, useEffect, type FormEvent } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  updateProfile,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  Loader2,
  LogIn,
  UserPlus,
  Sparkles,
  GraduationCap,
  MapPin,
  Award,
} from "lucide-react";

type Mode = "login" | "signup";

export function AuthScreen() {
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [busy, setBusy] = useState<null | "email" | "google" | "reset">(null);
  const [resetSent, setResetSent] = useState(false);
  const { toast } = useToast();

  // Handle the result of a redirect-based Google sign-in (when popup was
  // blocked and we fell back to signInWithRedirect).
  useEffect(() => {
    let cancelled = false;
    getRedirectResult(auth)
      .then((result) => {
        if (cancelled) return;
        if (result?.user) {
          toast({
            title: "Signed in",
            description: "Welcome to Bano Qabil AI!",
          });
        }
      })
      .catch((err) => {
        const code = (err as { code?: string }).code || "";
        if (code === "auth/popup-closed-by-user") return; // user cancelled
        toast({
          title: "Google sign-in failed",
          description: friendlyAuthError(code),
          variant: "destructive",
        });
      });
    return () => {
      cancelled = true;
    };
  }, [toast]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy("email");
    try {
      if (mode === "signup") {
        if (!email.trim() || password.length < 6) {
          toast({
            title: "Check your details",
            description: "Use a valid email and a password of at least 6 characters.",
            variant: "destructive",
          });
          setBusy(null);
          return;
        }
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        if (name.trim()) {
          await updateProfile(cred.user, { displayName: name.trim() });
        }
        toast({
          title: "Welcome to Bano Qabil AI! 🎉",
          description: "Your account has been created.",
        });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        toast({ title: "Signed in", description: "Welcome back!" });
      }
    } catch (err) {
      const code = (err as { code?: string }).code || "";
      toast({
        title: mode === "signup" ? "Sign up failed" : "Sign in failed",
        description: friendlyAuthError(code),
        variant: "destructive",
      });
    } finally {
      setBusy(null);
    }
  };

  const handleGoogle = async () => {
    if (busy) return;
    setBusy("google");
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      toast({ title: "Signed in", description: "Welcome to Bano Qabil AI!" });
    } catch (err) {
      const code = (err as { code?: string }).code || "";
      // If the popup was blocked or failed to open, fall back to a full-page
      // redirect sign-in, which is far more reliable (no popup permissions).
      if (
        code === "auth/popup-blocked" ||
        code === "auth/cancelled-popup-request" ||
        code === "auth/operation-not-supported-in-this-environment" ||
        code === "auth/auth/network-request-failed"
      ) {
        try {
          await signInWithRedirect(auth, provider);
          return; // page will redirect; result handled on return via getRedirectResult
        } catch {
          toast({
            title: "Google sign-in failed",
            description:
              "The popup was blocked and redirect sign-in failed. Please allow popups for this site or use email/password.",
            variant: "destructive",
          });
        }
      } else if (code === "auth/popup-closed-by-user") {
        // user closed the popup themselves — no need for an error toast
      } else {
        toast({
          title: "Google sign-in failed",
          description: friendlyAuthError(code),
          variant: "destructive",
        });
      }
    } finally {
      setBusy(null);
    }
  };

  const handleReset = async () => {
    if (!email.trim()) {
      toast({
        title: "Enter your email",
        description: "Type your email above first, then reset your password.",
        variant: "destructive",
      });
      return;
    }
    setBusy("reset");
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setResetSent(true);
      toast({
        title: "Reset email sent",
        description: "Check your inbox for a password reset link.",
      });
    } catch (err) {
      const code = (err as { code?: string }).code || "";
      toast({
        title: "Could not send reset email",
        description: friendlyAuthError(code),
        variant: "destructive",
      });
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="bq-app-bg min-h-screen flex flex-col">
      {/* Top brand bar */}
      <div className="flex items-center justify-between px-5 md:px-8 h-16">
        <div className="flex items-center gap-2.5">
          <Logo size={40} tile withAiBadge />
          <div className="leading-tight">
            <p className="font-bold text-[15px]">
              Bano Qabil <span className="text-primary">AI</span>
            </p>
            <p className="text-[11px] text-muted-foreground">
              Alkhidmat Tech Assistant
            </p>
          </div>
        </div>
        <a
          href="https://banoqabil.org"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary transition-colors"
        >
          banoqabil.org
        </a>
      </div>

      {/* Main split layout */}
      <div className="flex-1 grid lg:grid-cols-2">
        {/* Left: brand / value prop */}
        <div className="hidden lg:flex flex-col justify-center px-12 xl:px-20 py-10">
          <div className="max-w-md">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-5">
              <Sparkles className="w-3.5 h-3.5" />
              BanoQabil 5.0 · AI-powered
            </span>
            <h1 className="text-4xl xl:text-[44px] font-bold tracking-tight leading-tight">
              Your free AI guide to{" "}
              <span className="bg-gradient-to-r from-primary to-violet-500 bg-clip-text text-transparent">
                Pakistan&apos;s largest IT &amp; AI program
              </span>
            </h1>
            <p className="mt-4 text-base text-muted-foreground leading-relaxed">
              Sign in to chat with Bano Qabil AI — get instant help with free
              courses, admissions, campuses, freelancing and tech careers.
            </p>

            <div className="mt-8 space-y-3">
              {[
                {
                  icon: GraduationCap,
                  title: "1.5M+ students trained",
                  body: "Free IT & AI courses across 175+ campuses in Pakistan.",
                },
                {
                  icon: MapPin,
                  title: "65 districts nationwide",
                  body: "From Karachi to Islamabad to Gilgit-Baltistan.",
                },
                {
                  icon: Award,
                  title: "Career enablement",
                  body: "Incubation, job portal & freelance guidance.",
                },
              ].map((f) => {
                const Icon = f.icon;
                return (
                  <div key={f.title} className="flex items-start gap-3">
                    <span className="grid place-items-center w-10 h-10 rounded-xl bg-card border border-border text-primary shadow-sm shrink-0">
                      <Icon className="w-5 h-5" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold">{f.title}</p>
                      <p className="text-sm text-muted-foreground">{f.body}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: auth card */}
        <div className="flex items-center justify-center px-4 py-8 sm:px-8">
          <div className="w-full max-w-md">
            <div className="bg-card rounded-2xl border border-border shadow-xl overflow-hidden">
              {/* Tabs */}
              <div className="grid grid-cols-2 p-1.5 m-3 mb-0 rounded-xl bg-secondary/60">
                <button
                  onClick={() => {
                    setMode("login");
                    setResetSent(false);
                  }}
                  className={cn(
                    "flex items-center justify-center gap-1.5 h-10 rounded-lg text-sm font-semibold transition-all",
                    mode === "login"
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <LogIn className="w-4 h-4" />
                  Sign In
                </button>
                <button
                  onClick={() => {
                    setMode("signup");
                    setResetSent(false);
                  }}
                  className={cn(
                    "flex items-center justify-center gap-1.5 h-10 rounded-lg text-sm font-semibold transition-all",
                    mode === "signup"
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <UserPlus className="w-4 h-4" />
                  Sign Up
                </button>
              </div>

              <div className="p-6 pt-5">
                <div className="mb-5 text-center">
                  <div className="flex justify-center mb-3 lg:hidden">
                    <Logo size={56} tile withAiBadge />
                  </div>
                  <h2 className="text-xl font-bold">
                    {mode === "login"
                      ? "Welcome back 👋"
                      : "Create your account"}
                  </h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    {mode === "login"
                      ? "Sign in to continue to Bano Qabil AI."
                      : "Join thousands learning tech skills for free."}
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-3.5">
                  {mode === "signup" && (
                    <Field
                      icon={<User className="w-[18px] h-[18px]" />}
                      label="Full name"
                    >
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Ahmed Khan"
                        className="w-full bg-transparent outline-none text-sm text-foreground placeholder:text-muted-foreground"
                      />
                    </Field>
                  )}

                  <Field icon={<Mail className="w-[18px] h-[18px]" />} label="Email">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      autoComplete="email"
                      className="w-full bg-transparent outline-none text-sm text-foreground placeholder:text-muted-foreground"
                    />
                  </Field>

                  <Field
                    icon={<Lock className="w-[18px] h-[18px]" />}
                    label="Password"
                    trailing={
                      <button
                        type="button"
                        onClick={() => setShowPwd((s) => !s)}
                        className="text-muted-foreground hover:text-foreground transition-colors"
                        aria-label={showPwd ? "Hide password" : "Show password"}
                      >
                        {showPwd ? (
                          <EyeOff className="w-[18px] h-[18px]" />
                        ) : (
                          <Eye className="w-[18px] h-[18px]" />
                        )}
                      </button>
                    }
                  >
                    <input
                      type={showPwd ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={
                        mode === "signup" ? "Min. 6 characters" : "Your password"
                      }
                      autoComplete={
                        mode === "signup" ? "new-password" : "current-password"
                      }
                      className="w-full bg-transparent outline-none text-sm text-foreground placeholder:text-muted-foreground"
                    />
                  </Field>

                  {mode === "login" && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={handleReset}
                        disabled={busy === "reset"}
                        className="text-xs font-medium text-primary hover:underline disabled:opacity-50 flex items-center gap-1"
                      >
                        {busy === "reset" ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : null}
                        {resetSent ? "Reset link sent ✓" : "Forgot password?"}
                      </button>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={busy === "email"}
                    className="w-full h-11 rounded-xl bg-primary text-primary-foreground font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-60 shadow-sm"
                  >
                    {busy === "email" ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : mode === "login" ? (
                      <LogIn className="w-4 h-4" />
                    ) : (
                      <UserPlus className="w-4 h-4" />
                    )}
                    {mode === "login" ? "Sign In" : "Create Account"}
                  </button>
                </form>

                <div className="flex items-center gap-3 my-4">
                  <div className="flex-1 h-px bg-border" />
                  <span className="text-[11px] text-muted-foreground uppercase tracking-wider">
                    or
                  </span>
                  <div className="flex-1 h-px bg-border" />
                </div>

                <button
                  onClick={handleGoogle}
                  disabled={busy !== null}
                  className="w-full h-11 rounded-xl border border-border bg-card text-foreground font-semibold text-sm flex items-center justify-center gap-2.5 hover:bg-secondary transition-colors disabled:opacity-60"
                >
                  {busy === "google" ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <GoogleIcon />
                  )}
                  Continue with Google
                </button>

                <p className="text-center text-[11px] text-muted-foreground mt-4 leading-relaxed">
                  By continuing you agree to Bano Qabil&apos;s terms. This is an
                  educational AI assistant — verify important admission details on
                  the official portals.
                </p>
              </div>
            </div>

            <p className="text-center text-xs text-muted-foreground mt-5">
              {mode === "login" ? "New to Bano Qabil AI? " : "Already have an account? "}
              <button
                onClick={() => {
                  setMode(mode === "login" ? "signup" : "login");
                  setResetSent(false);
                }}
                className="font-semibold text-primary hover:underline"
              >
                {mode === "login" ? "Create an account" : "Sign in instead"}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({
  icon,
  label,
  trailing,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  trailing?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="block text-xs font-semibold text-muted-foreground mb-1.5">
        {label}
      </span>
      <span className="flex items-center gap-2.5 h-11 px-3.5 rounded-xl bg-secondary/60 border border-transparent focus-within:border-primary/40 focus-within:bg-card transition-colors">
        <span className="text-muted-foreground">{icon}</span>
        {children}
        {trailing}
      </span>
    </label>
  );
}

function GoogleIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 48 48" aria-hidden>
      <path
        fill="#FFC107"
        d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"
      />
      <path
        fill="#FF3D00"
        d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0124 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 01-4.087 5.571l6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"
      />
    </svg>
  );
}

function friendlyAuthError(code: string): string {
  switch (code) {
    case "auth/invalid-email":
      return "That email address looks invalid.";
    case "auth/user-disabled":
      return "This account has been disabled.";
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Incorrect email or password. Please try again.";
    case "auth/email-already-in-use":
      return "An account with this email already exists. Try signing in.";
    case "auth/weak-password":
      return "Password is too weak. Use at least 6 characters.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a moment and try again.";
    case "auth/network-request-failed":
      return "Network error. Check your internet connection.";
    case "auth/operation-not-allowed":
    case "auth/configuration-not-found":
      return (
        "Email/Password sign-in is not enabled for this Firebase project yet. " +
        "Open Firebase Console → Authentication → Sign-in method → enable Email/Password (and Google) to allow logins."
      );
    default:
      return "Something went wrong. Please try again.";
  }
}
