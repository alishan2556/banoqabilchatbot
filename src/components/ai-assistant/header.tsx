"use client";

import { useState } from "react";
import {
  Plus,
  Share2,
  Bell,
  Settings,
  Menu,
  Lightbulb,
} from "lucide-react";
import { useChatStore } from "@/lib/chat-store";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { BQAvatar } from "./bq-avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function Header() {
  const newConversation = useChatStore((s) => s.newConversation);
  const setSidebarOpen = useChatStore((s) => s.setSidebarOpen);
  const sidebarOpen = useChatStore((s) => s.sidebarOpen);
  const activeConversation = useChatStore((s) => s.activeConversation());
  const { toast } = useToast();

  const [query, setQuery] = useState("");

  const handleShare = async () => {
    const text = activeConversation
      ? activeConversation.messages
          .map((m) => `${m.role === "user" ? "You" : "Bano Qabil AI"}: ${m.content}`)
          .join("\n\n")
      : "My Bano Qabil AI conversation";
    try {
      if (navigator.share) {
        await navigator.share({ title: "Bano Qabil AI", text });
      } else {
        await navigator.clipboard.writeText(text);
        toast({
          title: "Conversation copied",
          description: "The full chat has been copied to your clipboard.",
        });
      }
    } catch {
      toast({ title: "Share cancelled", variant: "destructive" });
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    toast({
      title: "Search",
      description: `Searching chats for "${query}"… (use the sidebar search for full history)`,
    });
  };

  return (
    <header className="flex items-center gap-3 h-16 px-4 md:px-6 border-b border-border bg-card/60 backdrop-blur-xl">
      {/* Mobile menu */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="md:hidden grid place-items-center w-9 h-9 rounded-lg hover:bg-secondary text-foreground"
        aria-label="Toggle sidebar"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Brand (mobile) */}
      <div className="md:hidden flex items-center gap-2">
        <BQAvatar size={30} pulse={false} />
        <span className="font-bold text-sm">
          Bano Qabil <span className="text-primary">AI</span>
        </span>
      </div>

      {/* Desktop search */}
      <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md">
        <div className="relative w-full group">
          <Lightbulb className="absolute left-3 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-primary/70 pointer-events-none" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search or ask Bano Qabil AI…"
            className="w-full h-10 pl-10 pr-4 rounded-xl bg-secondary/70 text-sm text-foreground placeholder:text-muted-foreground outline-none border border-transparent focus:border-primary/40 focus:bg-card transition-all"
          />
        </div>
      </form>

      <div className="flex-1 md:hidden" />

      {/* Right actions */}
      <div className="flex items-center gap-2">
        <TooltipProvider delayDuration={150}>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={() => newConversation()}
                className="flex items-center gap-1.5 h-9 px-3 rounded-lg border border-primary/30 bg-primary/5 text-primary text-sm font-medium hover:bg-primary/10 transition-colors"
              >
                <Plus className="w-[18px] h-[18px]" />
                <span className="hidden sm:inline">New Chat</span>
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom">Start a new chat</TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <TooltipProvider delayDuration={150}>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={handleShare}
                className="flex items-center gap-1.5 h-9 px-3 rounded-lg border border-border bg-card text-foreground text-sm font-medium hover:bg-secondary transition-colors"
              >
                <Share2 className="w-[18px] h-[18px]" />
                <span className="hidden sm:inline">Share</span>
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom">Share this conversation</TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <div className="hidden sm:flex items-center gap-1 ml-1">
          <IconButton label="Notifications">
            <Bell className="w-[18px] h-[18px]" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary" />
          </IconButton>
          <IconButton label="Settings">
            <Settings className="w-[18px] h-[18px]" />
          </IconButton>
        </div>

        <div className="w-px h-6 bg-border mx-1 hidden sm:block" />

        {/* User profile */}
        <button className="flex items-center gap-2.5 h-10 pl-1 pr-2 rounded-full hover:bg-secondary transition-colors">
          <div className="relative">
            <div
              className="w-9 h-9 rounded-full grid place-items-center text-white text-sm font-semibold shadow-sm"
              style={{
                background: "linear-gradient(135deg, #8B5CF6, #A855F7)",
              }}
            >
              JA
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-card" />
          </div>
          <div className="hidden lg:block text-left leading-tight">
            <p className="text-sm font-semibold text-foreground">John Abraham</p>
            <p className="text-[11px] text-muted-foreground">BQ Student</p>
          </div>
        </button>
      </div>
    </header>
  );
}

function IconButton({
  children,
  label,
}: {
  children: React.ReactNode;
  label: string;
}) {
  return (
    <TooltipProvider delayDuration={150}>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            aria-label={label}
            className={cn(
              "relative grid place-items-center w-9 h-9 rounded-lg text-foreground hover:bg-secondary transition-colors"
            )}
          >
            {children}
          </button>
        </TooltipTrigger>
        <TooltipContent side="bottom">{label}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
