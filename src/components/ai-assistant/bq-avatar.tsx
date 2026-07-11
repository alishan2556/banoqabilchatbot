"use client";

import { cn } from "@/lib/utils";

interface BQAvatarProps {
  size?: number;
  className?: string;
  pulse?: boolean;
}

/**
 * Bano Qabil AI orb avatar - gradient ring with a glowing core,
 * matching the violet/lavender theme of the reference UI.
 */
export function BQAvatar({ size = 60, className, pulse = true }: BQAvatarProps) {
  return (
    <div
      className={cn("relative shrink-0", className)}
      style={{ width: size, height: size }}
      aria-hidden
    >
      {/* Outer glow */}
      <div
        className="absolute inset-0 rounded-full blur-md opacity-60"
        style={{
          background:
            "conic-gradient(from 180deg, #6366F1, #8B5CF6, #A855F7, #6366F1)",
        }}
      />
      {/* Gradient ring */}
      <div
        className={cn(
          "absolute inset-0 rounded-full bq-avatar-ring p-[2px]",
          pulse && "bq-pulse"
        )}
      >
        <div className="w-full h-full rounded-full bg-white flex items-center justify-center overflow-hidden">
          <svg
            viewBox="0 0 64 64"
            className="w-full h-full"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="bqInner" x1="0" y1="0" x2="64" y2="64">
                <stop stopColor="#6366F1" />
                <stop offset="0.55" stopColor="#8B5CF6" />
                <stop offset="1" stopColor="#A855F7" />
              </linearGradient>
            </defs>
            <path
              d="M32 13c-10.5 0-19 7.8-19 17.4 0 5.1 2.3 9.7 6 12.9.5.46.83 1.13.74 1.82l-.78 4.97c-.14.9.78 1.57 1.59 1.16l5.6-2.8c.53-.27 1.13-.32 1.7-.16 3 .9 6.18 1.39 9.5 1.28 10.1-.32 18.2-8 18.5-17.85C56.6 21.9 47.5 13 32 13z"
              fill="url(#bqInner)"
              opacity="0.92"
            />
            <circle cx="25" cy="30" r="2.6" fill="white" />
            <circle cx="32" cy="30" r="2.6" fill="white" />
            <circle cx="39" cy="30" r="2.6" fill="white" />
          </svg>
        </div>
      </div>
    </div>
  );
}
