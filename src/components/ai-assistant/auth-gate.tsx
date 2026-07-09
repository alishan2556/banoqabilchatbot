"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/lib/auth-store";
import { AuthScreen } from "./auth-screen";
import { AIAssistant } from "./ai-assistant";
import { Logo } from "./logo";

export function AuthGate() {
  const user = useAuthStore((s) => s.user);
  const loading = useAuthStore((s) => s.loading);
  const init = useAuthStore((s) => s.init);

  useEffect(() => {
    const unsub = init();
    return () => {
      unsub();
    };
  }, [init]);

  if (loading) {
    return (
      <div className="bq-app-bg min-h-screen grid place-items-center">
        <div className="flex flex-col items-center gap-4">
          <Logo size={72} tile withAiBadge />
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="w-2 h-2 rounded-full bg-primary bq-dot" />
            <span className="w-2 h-2 rounded-full bg-primary bq-dot" />
            <span className="w-2 h-2 rounded-full bg-primary bq-dot" />
            <span className="ml-1">Loading Bano Qabil AI…</span>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  return <AIAssistant />;
}
