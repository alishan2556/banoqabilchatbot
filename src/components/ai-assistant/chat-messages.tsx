"use client";

import { useEffect, useRef } from "react";
import { MessageBubble } from "./message-bubble";
import type { ChatMessage } from "@/lib/chat-types";

interface ChatMessagesProps {
  messages: ChatMessage[];
  isGenerating: boolean;
  onRegenerate: () => void;
}

export function ChatMessages({
  messages,
  isGenerating,
  onRegenerate,
}: ChatMessagesProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const stickToBottom = useRef(true);

  // Track whether user is near the bottom; only auto-scroll when they are.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onScroll = () => {
      const dist = el.scrollHeight - el.scrollTop - el.clientHeight;
      stickToBottom.current = dist < 120;
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (stickToBottom.current) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [messages]);

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-y-auto bq-scroll py-6 space-y-6"
    >
      {messages.map((m, i) => (
        <MessageBubble
          key={m.id}
          message={m}
          isLast={i === messages.length - 1}
          isGenerating={isGenerating}
          onRegenerate={onRegenerate}
        />
      ))}
      <div ref={bottomRef} className="h-1" />
    </div>
  );
}
