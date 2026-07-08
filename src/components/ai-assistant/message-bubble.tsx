"use client";

import { memo, useState } from "react";
import ReactMarkdown from "react-markdown";
import { Copy, Check, RefreshCw, ThumbsUp, ThumbsDown, User } from "lucide-react";
import { BQAvatar } from "./bq-avatar";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import type { ChatMessage } from "@/lib/chat-types";

interface MessageBubbleProps {
  message: ChatMessage;
  isLast: boolean;
  isGenerating: boolean;
  onRegenerate?: () => void;
}

function MessageBubbleBase({
  message,
  isLast,
  isGenerating,
  onRegenerate,
}: MessageBubbleProps) {
  const isUser = message.role === "user";
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<"up" | "down" | null>(null);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      toast({ title: "Copy failed", variant: "destructive" });
    }
  };

  return (
    <div className="bq-fade-up w-full">
      <div
        className={cn(
          "flex gap-3 md:gap-4 max-w-3xl mx-auto px-4 md:px-6",
          isUser && "flex-row-reverse"
        )}
      >
        {/* Avatar */}
        <div className="shrink-0 pt-0.5">
          {isUser ? (
            <div
              className="w-8 h-8 rounded-full grid place-items-center text-white text-xs font-semibold shadow-sm"
              style={{ background: "linear-gradient(135deg, #8B5CF6, #A855F7)" }}
            >
              <User className="w-4 h-4" />
            </div>
          ) : (
            <BQAvatar size={32} pulse={isGenerating && isLast} />
          )}
        </div>

        {/* Content */}
        <div className={cn("flex-1 min-w-0", isUser && "flex flex-col items-end")}>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-semibold text-foreground">
              {isUser ? "You" : "Bano Qabil AI"}
            </span>
            {!isUser && isGenerating && isLast && (
              <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                <span className="flex gap-0.5">
                  <span className="bq-dot w-1 h-1 rounded-full bg-primary" />
                  <span className="bq-dot w-1 h-1 rounded-full bg-primary" />
                  <span className="bq-dot w-1 h-1 rounded-full bg-primary" />
                </span>
                thinking…
              </span>
            )}
          </div>

          <div
            className={cn(
              "rounded-2xl px-4 py-3 text-[15px] leading-relaxed",
              isUser
                ? "bg-primary text-primary-foreground rounded-tr-md max-w-[85%]"
                : "bg-card border border-border text-foreground rounded-tl-md"
            )}
          >
            {isUser ? (
              <p className="whitespace-pre-wrap break-words">{message.content}</p>
            ) : message.content ? (
              <div className="bq-markdown">
                <ReactMarkdown>{message.content}</ReactMarkdown>
              </div>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                <span className="flex gap-0.5">
                  <span className="bq-dot w-1.5 h-1.5 rounded-full bg-primary" />
                  <span className="bq-dot w-1.5 h-1.5 rounded-full bg-primary" />
                  <span className="bq-dot w-1.5 h-1.5 rounded-full bg-primary" />
                </span>
              </span>
            )}
          </div>

          {/* Actions for assistant */}
          {!isUser && message.content && !(isGenerating && isLast) && (
            <div className="flex items-center gap-1 mt-1.5">
              <ActionBtn label="Copy" onClick={handleCopy}>
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </ActionBtn>
              {isLast && onRegenerate && (
                <ActionBtn label="Regenerate" onClick={onRegenerate}>
                  <RefreshCw className="w-3.5 h-3.5" />
                </ActionBtn>
              )}
              <ActionBtn
                label="Good response"
                active={feedback === "up"}
                onClick={() => setFeedback(feedback === "up" ? null : "up")}
              >
                <ThumbsUp className="w-3.5 h-3.5" />
              </ActionBtn>
              <ActionBtn
                label="Needs improvement"
                active={feedback === "down"}
                onClick={() => setFeedback(feedback === "down" ? null : "down")}
              >
                <ThumbsDown className="w-3.5 h-3.5" />
              </ActionBtn>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ActionBtn({
  children,
  label,
  onClick,
  active,
}: {
  children: React.ReactNode;
  label: string;
  onClick?: () => void;
  active?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        "grid place-items-center w-7 h-7 rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors",
        active && "text-primary bg-primary/10"
      )}
    >
      {children}
    </button>
  );
}

export const MessageBubble = memo(MessageBubbleBase);
