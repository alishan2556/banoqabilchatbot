"use client";

import {
  GraduationCap,
  ClipboardList,
  Route,
  Briefcase,
  MapPin,
  Wallet,
  ArrowUp,
} from "lucide-react";
import { BQAvatar } from "./bq-avatar";
import { SUGGESTED_PROMPTS } from "@/lib/suggested-prompts";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  GraduationCap,
  ClipboardList,
  Route,
  Briefcase,
  MapPin,
  Wallet,
};

interface WelcomeScreenProps {
  onPickPrompt: (prompt: string) => void;
}

export function WelcomeScreen({ onPickPrompt }: WelcomeScreenProps) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-2xl flex flex-col items-center text-center">
        {/* AI Avatar */}
        <div className="mb-5">
          <BQAvatar size={76} />
        </div>

        {/* Greeting */}
        <h1 className="text-2xl md:text-[28px] font-bold tracking-tight text-foreground">
          What can I help with?
        </h1>
        <p className="mt-2 text-sm md:text-base text-muted-foreground max-w-md">
          Your AI guide to Bano Qabil — free IT &amp; AI courses, admissions,
          campuses and tech careers across Pakistan.
        </p>

        {/* Quick stat chips */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          {[
            { label: "1.5M+ Students", tone: "violet" },
            { label: "175 Campuses", tone: "blue" },
            { label: "24 High-Tech Courses", tone: "emerald" },
          ].map((c) => (
            <span
              key={c.label}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-card border border-border text-foreground shadow-sm"
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  c.tone === "violet"
                    ? "bg-primary"
                    : c.tone === "blue"
                    ? "bg-sky-500"
                    : "bg-emerald-500"
                }`}
              />
              {c.label}
            </span>
          ))}
        </div>

        {/* Suggested prompts */}
        <div className="mt-8 w-full grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {SUGGESTED_PROMPTS.map((p) => {
            const Icon = ICONS[p.icon] ?? GraduationCap;
            return (
              <button
                key={p.id}
                onClick={() => onPickPrompt(p.prompt)}
                className="group text-left flex items-start gap-3 p-3.5 rounded-xl bg-card border border-border hover:border-primary/40 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
              >
                <span className="grid place-items-center w-9 h-9 shrink-0 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <Icon className="w-[18px] h-[18px]" />
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-sm font-semibold text-foreground">
                    {p.title}
                  </span>
                  <span className="block text-xs text-muted-foreground line-clamp-2 mt-0.5">
                    {p.prompt}
                  </span>
                </span>
                <ArrowUp className="w-4 h-4 text-muted-foreground/50 group-hover:text-primary rotate-45 transition-colors shrink-0 mt-1" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
