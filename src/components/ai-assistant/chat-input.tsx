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
  X,
  Loader2,
  FileText,
  Square as StopIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export interface Attachment {
  id: string;
  name: string;
  type: string;
  size: number;
  dataUrl?: string; // for images (preview)
  kind: "image" | "file";
}

interface ChatInputProps {
  onSend: (text: string, attachments: Attachment[]) => void;
  onStop?: () => void;
  onNewChat?: () => void;
  isGenerating: boolean;
  compact?: boolean;
}

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ChatInput({
  onSend,
  onStop,
  onNewChat,
  isGenerating,
  compact,
}: ChatInputProps) {
  const [value, setValue] = useState("");
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);

  const taRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const { toast } = useToast();

  const autoResize = () => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 200) + "px";
  };

  const handleSend = () => {
    const text = value.trim();
    if ((!text && attachments.length === 0) || isGenerating) return;
    onSend(text, attachments);
    setValue("");
    setAttachments([]);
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

  const readFile = (file: File): Promise<Attachment> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const isImage = file.type.startsWith("image/");
        resolve({
          id: uid(),
          name: file.name,
          type: file.type || "application/octet-stream",
          size: file.size,
          dataUrl: isImage ? (reader.result as string) : undefined,
          kind: isImage ? "image" : "file",
        });
      };
      reader.onerror = reject;
      if (file.type.startsWith("image/")) {
        reader.readAsDataURL(file);
      } else {
        // still read as data URL so we could include content if needed
        reader.readAsDataURL(file);
      }
    });
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const max = 8;
    const arr = Array.from(files).slice(0, max - attachments.length);
    if (arr.length === 0) {
      toast({
        title: "Attachment limit",
        description: `You can attach up to ${max} files at once.`,
        variant: "destructive",
      });
      return;
    }
    try {
      const parsed = await Promise.all(arr.map(readFile));
      setAttachments((prev) => [...prev, ...parsed]);
    } catch {
      toast({
        title: "Could not read file",
        description: "Please try a different file.",
        variant: "destructive",
      });
    }
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  const handleAttachClick = () => fileInputRef.current?.click();
  const handleImageClick = () => imageInputRef.current?.click();

  const handlePlusClick = () => {
    if (onNewChat) {
      onNewChat();
    } else {
      // fallback: clear current draft
      setValue("");
      setAttachments([]);
    }
  };

  // ---- Voice recording ----
  const stopRecording = () => {
    const mr = mediaRecorderRef.current;
    if (mr && mr.state !== "inactive") {
      mr.stop();
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  const transcribe = async (base64: string) => {
    setIsTranscribing(true);
    try {
      const res = await fetch("/api/transcribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ audio: base64, format: "webm" }),
      });
      const data = await res.json();
      const text: string = (data?.text || "").trim();
      if (text) {
        setValue((prev) => {
          const next = prev ? prev.replace(/\s+$/, "") + " " + text : text;
          return next;
        });
        requestAnimationFrame(() => {
          taRef.current?.focus();
          autoResize();
        });
        toast({
          title: "Voice transcribed",
          description: "Your speech has been added to the message.",
        });
      } else {
        toast({
          title: "Couldn't hear that",
          description: "No speech was detected. Please try again.",
          variant: "destructive",
        });
      }
    } catch {
      toast({
        title: "Transcription failed",
        description: "Voice service is unavailable right now.",
        variant: "destructive",
      });
    } finally {
      setIsTranscribing(false);
    }
  };

  const handleMicClick = async () => {
    if (isRecording) {
      stopRecording();
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      toast({
        title: "Microphone unavailable",
        description: "Your browser does not support voice input.",
        variant: "destructive",
      });
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mr = new MediaRecorder(stream);
      mediaRecorderRef.current = mr;
      chunksRef.current = [];
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      mr.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        if (blob.size === 0) {
          setIsRecording(false);
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          setIsRecording(false);
          transcribe(reader.result as string);
        };
        reader.onerror = () => setIsRecording(false);
        reader.readAsDataURL(blob);
      };
      mr.start();
      setIsRecording(true);
      toast({
        title: "Listening…",
        description: "Tap the mic again to stop and transcribe.",
      });
    } catch {
      toast({
        title: "Microphone blocked",
        description: "Please allow microphone access in your browser.",
        variant: "destructive",
      });
      setIsRecording(false);
    }
  };

  const hasContent = value.trim().length > 0 || attachments.length > 0;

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
        {/* Attachment previews */}
        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-2 px-3 pt-3">
            {attachments.map((a) => (
              <div
                key={a.id}
                className="group relative flex items-center gap-2 pl-1.5 pr-2 py-1.5 rounded-lg bg-secondary border border-border max-w-[220px]"
              >
                {a.kind === "image" && a.dataUrl ? (
                  <img
                    src={a.dataUrl}
                    alt={a.name}
                    className="w-8 h-8 rounded object-cover shrink-0"
                  />
                ) : (
                  <span className="grid place-items-center w-8 h-8 rounded bg-primary/10 text-primary shrink-0">
                    <FileText className="w-4 h-4" />
                  </span>
                )}
                <span className="flex flex-col min-w-0">
                  <span className="text-xs font-medium truncate max-w-[120px]">
                    {a.name}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    {formatSize(a.size)}
                  </span>
                </span>
                <button
                  onClick={() => removeAttachment(a.id)}
                  className="grid place-items-center w-5 h-5 rounded-full bg-foreground/70 text-background hover:bg-foreground transition-colors shrink-0"
                  aria-label={`Remove ${a.name}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Top hint row */}
        <div className="flex items-center gap-2 px-4 pt-3 pb-1">
          {isRecording ? (
            <span className="flex items-center gap-1.5 text-[11px] text-red-600 font-medium">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              Recording… tap mic to stop
            </span>
          ) : isTranscribing ? (
            <span className="flex items-center gap-1.5 text-[11px] text-primary font-medium">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Transcribing your voice…
            </span>
          ) : (
            <>
              <Lightbulb className="w-4 h-4 text-primary/80" />
              <span className="text-[11px] text-muted-foreground">
                Ask about courses, admissions, campuses or tech careers
              </span>
            </>
          )}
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
          disabled={isTranscribing}
          className="w-full resize-none bg-transparent px-4 pt-1 pb-2 text-[15px] leading-relaxed text-foreground placeholder:text-muted-foreground outline-none max-h-[200px] bq-scroll disabled:opacity-60"
        />

        {/* Bottom toolbar */}
        <div className="flex items-center gap-1 px-3 pb-2.5">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => {
              handleFiles(e.target.files);
              e.target.value = "";
            }}
          />
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => {
              handleFiles(e.target.files);
              e.target.value = "";
            }}
          />

          <TooltipProvider delayDuration={150}>
            <ToolBtn label="New chat" onClick={handlePlusClick}>
              <Plus className="w-[18px] h-[18px]" />
            </ToolBtn>
            <ToolBtn label="Attach file" onClick={handleAttachClick}>
              <Paperclip className="w-[18px] h-[18px]" />
            </ToolBtn>
            <ToolBtn label="Add image" onClick={handleImageClick}>
              <ImageIcon className="w-[18px] h-[18px]" />
            </ToolBtn>
          </TooltipProvider>

          <div className="flex-1" />

          <TooltipProvider delayDuration={150}>
            <ToolBtn
              label={isRecording ? "Stop recording" : "Voice input"}
              onClick={handleMicClick}
              active={isRecording}
            >
              {isRecording ? (
                <StopIcon className="w-[18px] h-[18px] text-red-500 fill-red-500" />
              ) : isTranscribing ? (
                <Loader2 className="w-[18px] h-[18px] animate-spin text-primary" />
              ) : (
                <Mic className="w-[18px] h-[18px]" />
              )}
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
                    disabled={!hasContent || isTranscribing}
                    className={cn(
                      "ml-1 grid place-items-center w-9 h-9 rounded-full transition-all",
                      hasContent && !isTranscribing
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
  active,
}: {
  children: React.ReactNode;
  label: string;
  onClick?: () => void;
  active?: boolean;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          onClick={onClick}
          aria-label={label}
          className={cn(
            "grid place-items-center w-9 h-9 rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors",
            active && "bg-red-50 text-red-500"
          )}
        >
          {children}
        </button>
      </TooltipTrigger>
      <TooltipContent side="top">{label}</TooltipContent>
    </Tooltip>
  );
}
