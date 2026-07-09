"use client";

import { cn } from "@/lib/utils";

interface LogoProps {
  size?: number;
  className?: string;
  /** Show a small "AI" badge in the corner */
  withAiBadge?: boolean;
  /** Wrap in a white rounded tile (good for avatars) */
  tile?: boolean;
}

/**
 * The official Bano Qabil logo (green crescent + star + Arabic wordmark).
 * Used for branding across the sidebar, header, welcome screen and avatars.
 */
export function Logo({
  size = 36,
  className,
  withAiBadge = false,
  tile = false,
}: LogoProps) {
  return (
    <span
      className={cn("relative inline-flex shrink-0", className)}
      style={{ width: size, height: size }}
    >
      {tile ? (
        <span
          className="grid place-items-center w-full h-full rounded-full bg-white shadow-sm ring-1 ring-black/5 overflow-hidden"
          style={{ padding: size * 0.06 }}
        >
          <img
            src="/banoqabil-logo.png"
            alt="Bano Qabil"
            className="w-full h-full object-contain"
            draggable={false}
          />
        </span>
      ) : (
        <img
          src="/banoqabil-logo.png"
          alt="Bano Qabil"
          className="w-full h-full object-contain"
          draggable={false}
        />
      )}

      {withAiBadge && (
        <span
          className="absolute -bottom-0.5 -right-0.5 grid place-items-center rounded-full bg-primary text-primary-foreground font-bold leading-none ring-2 ring-card"
          style={{
            fontSize: Math.max(8, size * 0.22),
            padding: size * 0.08,
            minWidth: size * 0.36,
            height: size * 0.36,
          }}
        >
          AI
        </span>
      )}
    </span>
  );
}
