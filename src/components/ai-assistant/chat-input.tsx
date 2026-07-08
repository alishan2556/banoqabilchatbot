"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import {
  Lightbulb,
  Plus,
  Paperclip,
  Mic,
  ArrowUp,
  Square,
  Image as ImageIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface ChatInputProps {
  onSend: (text: string) => void;
  onStop?: () => void;
  isGenerating: boolean;
  compact?: boolean;
}

export function ChatInput({
  onSend,
  onStop,
  isGenerating,
  compact,
}: ChatInputProps) {
  const [value, setValue] = useState("");
  const taRef = useRef<HTMLTextAreaElement>(null);
  const { toast } = useToast();

  const autoResize = () => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 200) + "px";
  };

  const handleSend = () => {
    const text = value.trim();
    if (!text || isGenerating) return;
    onSend(text);
    setValue("");
    requestAnimationFrame(() => {
      if (taRef.current) taRef.current.style.height = "auto";
    });
  };

  const handleKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleMic = () => {
    toast({
      title: "Voice input",
      description: "Voice input is coming soon to Bano Qabil AI.",
    });
  };

  const handleAttach = () => {
    toast({
      title: "Attachments",
      description: "You can paste images or files in the message box.",
    });
  };

  const handleImage = () => {
    toast({
      title: "Image upload",
      description: "Image understanding will be available soon.",
    });
  };

  return (
    <div
      className={cn(
        "w-full max-w-3xl mx-auto px-4 md:px-6 pb-4 md:pb-6",
        compact && "pb-3 md:pb-4"
      )}
    >
      <div
        className={cn(
          "relative rounded-2xl border bg-card shadow-sm transition-all",
          "border-border focus-within:border-primary/50 focus-within:shadow-md"
        )}
      >
        {/* Optional top hint row */}
        <div className="flex items-center gap-2 px-4 pt-3 pb-1">
          <Lightbulb className="w-4 h-4 text-primary/80" />
          <span className="text-[11px] text-muted-foreground">
            Ask about courses, admissions, campuses or tech careers
          </span>
        </div>

        {/* Textarea */}
        <textarea
          ref={taRef}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            autoResize();
          }}
          onKeyDown={handleKey}
          rows={1}
          placeholder="Ask anything AI assistant"
          className="w-full resize-none bg-transparent px-4 pt-1 pb-2 text-[15px] leading-relaxed text-foreground placeholder:text-muted-foreground outline-none max-h-[200px] bq-scroll"
        />

        {/* Bottom toolbar */}
        <div className="flex items-center gap-1 px-3 pb-2.5">
          <TooltipProvider delayDuration={150}>
            <ToolBtn label="Add" onClick={() => toast({ title: "New chat", description: "Start a new conversation from the sidebar or header." })}>
              <Plus className="w-[18px] h-[18px]" />
            </ToolBtn>
            <ToolBtn label="Attach file" onClick={handleAttach}>
              <Paperclip className="w-[18px] h-[18px]" />
            </ToolBtn>
            <ToolBtn label="Add image" onClick={handleImage}>
              <ImageIcon className="w-[18px] h-[18px]" />
            </ToolBtn>
          </TooltipProvider>

          <div className="flex-1" />

          <TooltipProvider delayDuration={150}>
            <ToolBtn label="Voice input" onClick={handleMic}>
              <Mic className="w-[18px] h-[18px]" />
            </ToolBtn>

            {isGenerating ? (
              <button
                onClick={onStop}
                className="ml-1 grid place-items-center w-9 h-9 rounded-full bg-foreground text-background hover:opacity-90 transition-opacity"
                aria-label="Stop generating"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
              </button>
            ) : (
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={handleSend}
                    disabled={!value.trim()}
                    className={cn(
                      "ml-1 grid place-items-center w-9 h-9 rounded-full transition-all",
                      value.trim()
                        ? "bg-primary text-primary-foreground hover:opacity-90 hover:scale-105 shadow-sm"
                        : "bg-secondary text-muted-foreground cursor-not-allowed"
                    )}
                    aria-label="Send message"
                  >
                    <ArrowUp className="w-[18px] h-[18px]" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="top">Send (Enter)</TooltipContent>
              </Tooltip>
            )}
          </TooltipProvider>
        </div>
      </div>

      <p className="text-center text-[11px] text-muted-foreground mt-2.5">
        Bano Qabil AI can make mistakes. Verify important info about admissions,
        fees and schedules on the official portals.
      </p>
    </div>
  );
}

function ToolBtn({
  children,
  label,
  onClick,
}: {
  children: React.ReactNode;
  label: string;
  onClick?: () => void;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          onClick={onClick}
          aria-label={label}
          className="grid place-items-center w-9 h-9 rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
        >
          {children}
        </button>
      </TooltipTrigger>
      <TooltipContent side="top">{label}</TooltipContent>
    </Tooltip>
  );
}
