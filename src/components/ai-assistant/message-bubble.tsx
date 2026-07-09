"use client";

import { memo, useState, useMemo, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import { Copy, Check, RefreshCw, ThumbsUp, ThumbsDown, User } from "lucide-react";
import { Logo } from "./logo";
import { MermaidDiagram } from "./mermaid-diagram";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import type { ChatMessage } from "@/lib/chat-types";

/**
 * Normalize markdown for proper rendering:
 * 1. Wrap bare mermaid syntax (not in code fences) in proper fences.
 * 2. Auto-close unclosed mermaid blocks at the first blank line.
 * 3. Ensure code fences always have a newline before them.
 * 4. Auto-close any remaining unclosed code fences.
 */
function normalizeMarkdown(text: string): string {
  // FIRST: ensure code fences always have a newline before them so they're
  // on their own line (AI often writes "text```mermaid" without a newline).
  let normalized = text.replace(/([^\n])(```)/g, "$1\n$2");

  const lines = normalized.split("\n");
  const result: string[] = [];
  let inFence = false;
  let fenceLang = "";
  let i = 0;

  while (i < lines.length) {
    let line = lines[i];
    let trimmed = line.trim();

    // Fix: AI sometimes puts content on the same line as the closing fence,
    // e.g. "```## Heading" or "```Some text". Split these into two lines:
    // "```" (closing fence) + "## Heading" (content).
    if (trimmed.startsWith("```") && trimmed.length > 3 && !trimmed.substring(3).match(/^\s*$/)) {
      const afterFence = trimmed.substring(3);
      // If the part after ``` is a language tag (single word, no spaces), it's
      // an opening fence - keep it as is. Otherwise it's a closing fence with
      // trailing content - split it.
      if (afterFence.includes(" ") || afterFence.startsWith("#") || afterFence.startsWith("-")) {
        // Split into closing fence + content
        lines.splice(i, 1, "```", afterFence);
        line = lines[i];
        trimmed = line.trim();
      }
    }

    // Track code fence state
    if (trimmed.startsWith("```")) {
      if (!inFence) {
        // Only accept opening fences that have a language tag (e.g. ```mermaid,
        // ```python). A bare ``` when not in a fence is a stray closing fence
        // from a previous auto-close - skip it.
        const lang = trimmed.substring(3).trim();
        if (lang === "") {
          // Stray closing fence - skip it
          i++;
          continue;
        }
        inFence = true;
        fenceLang = lang;
        result.push(line);
        i++;
        continue;
      } else {
        // Closing fence
        inFence = false;
        fenceLang = "";
        result.push(line);
        i++;
        continue;
      }
    }

    // If in a mermaid fence and we hit a blank line, auto-close the fence
    // (mermaid blocks end at the first blank line)
    if (inFence && fenceLang === "mermaid" && trimmed === "") {
      result.push("```");
      result.push("");
      inFence = false;
      fenceLang = "";
      i++;
      continue;
    }

    // If in a mermaid fence and the line doesn't look like mermaid, auto-close
    if (inFence && fenceLang === "mermaid" && trimmed !== "") {
      const looksMermaid =
        /^(flowchart|graph|sequenceDiagram|classDiagram|stateDiagram|erDiagram|participant|actor|subgraph|end|style|class|direction|[A-Z][A-Za-z0-9]*\s*(\[|\(|\{|-->|->>|-->>|---|\|)|-->|->>|-->>|---)/.test(
          trimmed
        ) || trimmed.startsWith("%");
      if (!looksMermaid) {
        // Close the mermaid fence before this line
        result.push("```");
        result.push("");
        inFence = false;
        fenceLang = "";
        // Don't increment i, reprocess this line
        continue;
      }
    }

    // If not in a fence, check if this line starts a bare mermaid block
    if (!inFence) {
      const mermaidStarters = [
        "flowchart TD",
        "flowchart LR",
        "flowchart BT",
        "flowchart RL",
        "graph TD",
        "graph LR",
        "graph BT",
        "graph RL",
        "sequenceDiagram",
        "classDiagram",
        "stateDiagram",
        "erDiagram",
      ];
      const isMermaidStart = mermaidStarters.some((s) =>
        trimmed.startsWith(s)
      );

      if (isMermaidStart) {
        // Collect mermaid lines until a blank line or non-mermaid line
        const mermaidLines: string[] = [trimmed];
        let j = i + 1;
        while (j < lines.length) {
          const mLine = lines[j].trim();
          if (mLine === "") break;
          const looksM =
            /^(flowchart|graph|sequenceDiagram|classDiagram|stateDiagram|erDiagram|participant|actor|subgraph|end|style|class|direction|[A-Z][A-Za-z0-9]*\s*(\[|\(|\{|-->|->>|-->>|---|\|)|-->|->>|-->>|---)/.test(
              mLine
            ) || mLine.startsWith("%");
          if (!looksM) break;
          mermaidLines.push(lines[j]);
          j++;
        }
        if (mermaidLines.length > 1) {
          result.push("```mermaid");
          result.push(...mermaidLines);
          result.push("```");
          i = j;
          continue;
        }
      }
    }

    result.push(line);
    i++;
  }

  // Close any still-open fence at the end
  if (inFence) {
    result.push("```");
  }

  normalized = result.join("\n");

  // Ensure code fences have a newline before them (final safety pass).
  normalized = normalized.replace(/([^\n])(```)/g, "$1\n$2");

  return normalized;
}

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

  // Normalize markdown content for proper code fence rendering.
  const normalizedContent = useMemo(
    () => (isUser ? message.content : normalizeMarkdown(message.content)),
    [message.content, isUser]
  );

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
            <Logo size={32} tile />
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
                <ReactMarkdown
                  components={{
                    code({ className, children, ...props }: {
                      className?: string;
                      children?: ReactNode;
                      [key: string]: unknown;
                    }) {
                      // Properly extract text from children (which may be an
                      // array of strings/elements). Using join("") handles
                      // arrays correctly, avoiding comma-separated output.
                      const text = Array.isArray(children)
                        ? children.map((c) => (typeof c === "string" ? c : String(c ?? ""))).join("")
                        : String(children ?? "");
                      const lang = /language-(\w+)/.exec(className || "")?.[1];
                      // Mermaid code blocks -> render as diagrams
                      if (lang === "mermaid") {
                        return <MermaidDiagram chart={text} />;
                      }
                      // Fallback: if the code text looks like mermaid but
                      // wasn't tagged, render it as a diagram too.
                      const trimmed = text.trim();
                      if (
                        trimmed.startsWith("flowchart") ||
                        trimmed.startsWith("sequenceDiagram") ||
                        trimmed.startsWith("graph ") ||
                        trimmed.startsWith("erDiagram") ||
                        trimmed.startsWith("classDiagram") ||
                        trimmed.startsWith("stateDiagram")
                      ) {
                        return <MermaidDiagram chart={text} />;
                      }
                      // Inline code (no language class) -> simple styled span
                      if (!className) {
                        return (
                          <code className="px-1 py-0.5 rounded bg-muted text-[0.86em] font-mono" {...props}>
                            {children}
                          </code>
                        );
                      }
                      // Block code with language -> styled pre block
                      return (
                        <code className={className} {...props}>
                          {children}
                        </code>
                      );
                    },
                    pre({ children }) {
                      // If the pre contains a MermaidDiagram, render it directly
                      // without the pre wrapper (the diagram handles its own container).
                      const child = Array.isArray(children) ? children[0] : children;
                      if (
                        child &&
                        typeof child === "object" &&
                        "props" in child &&
                        child.props &&
                        typeof child.props === "object" &&
                        "className" in child.props &&
                        /language-mermaid/.test(String((child.props as { className?: string }).className || ""))
                      ) {
                        return <>{children}</>;
                      }
                      return <pre>{children}</pre>;
                    },
                  }}
                >
                  {normalizedContent}
                </ReactMarkdown>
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
