"use client";

import { Heart, Globe } from "lucide-react";
import { Logo } from "./logo";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-card/50 backdrop-blur-sm">
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
        <p className="flex items-center gap-2">
          <Logo size={20} />
          <span className="flex items-center gap-1.5">
            © {new Date().getFullYear()} Bano Qabil AI · An initiative of
            <span className="font-medium text-foreground">Alkhidmat Foundation</span>
          </span>
        </p>
        <div className="flex items-center gap-4">
          <a
            href="https://banoqabil.org"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 hover:text-primary transition-colors"
          >
            <Globe className="w-3.5 h-3.5" />
            banoqabil.org
          </a>
          <a
            href="https://banoqabil.pk"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 hover:text-primary transition-colors"
          >
            <Globe className="w-3.5 h-3.5" />
            banoqabil.pk
          </a>
          <span className="hidden sm:flex items-center gap-1">
            Built with
            <Heart className="w-3 h-3 text-primary fill-primary" />
            for Pakistani youth
          </span>
        </div>
      </div>
    </footer>
  );
}
