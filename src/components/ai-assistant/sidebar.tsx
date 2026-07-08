"use client";

import { useState } from "react";
import {
  Plus,
  Search,
  MessageSquare,
  Trash2,
  PanelLeftClose,
  PanelLeft,
  Sparkles,
  Pencil,
  Check,
  X,
} from "lucide-react";
import { useChatStore } from "@/lib/chat-store";
import { cn } from "@/lib/utils";
import { BQAvatar } from "./bq-avatar";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

function groupByDate(conv: { updatedAt: number }[]): string {
  const now = new Date();
  const d = new Date(conv.updatedAt);
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfYesterday = startOfToday - 86400000;
  const startOf7 = startOfToday - 7 * 86400000;
  const startOf30 = startOfToday - 30 * 86400000;
  if (conv.updatedAt >= startOfToday) return "Today";
  if (conv.updatedAt >= startOfYesterday) return "Yesterday";
  if (conv.updatedAt >= startOf7) return "Previous 7 days";
  if (conv.updatedAt >= startOf30) return "Previous 30 days";
  return "Older";
}

export function Sidebar() {
  const conversations = useChatStore((s) => s.conversations);
  const activeId = useChatStore((s) => s.activeId);
  const sidebarOpen = useChatStore((s) => s.sidebarOpen);
  const searchQuery = useChatStore((s) => s.searchQuery);

  const newConversation = useChatStore((s) => s.newConversation);
  const selectConversation = useChatStore((s) => s.selectConversation);
  const deleteConversation = useChatStore((s) => s.deleteConversation);
  const renameConversation = useChatStore((s) => s.renameConversation);
  const setSidebarOpen = useChatStore((s) => s.setSidebarOpen);
  const setSearchQuery = useChatStore((s) => s.setSearchQuery);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState("");

  const filtered = conversations.filter((c) =>
    searchQuery.trim()
      ? (c.title + " " + c.messages.map((m) => m.content).join(" "))
          .toLowerCase()
          .includes(searchQuery.toLowerCase())
      : true
  );

  // group by date
  const groups: { label: string; items: typeof filtered }[] = [];
  const order = ["Today", "Yesterday", "Previous 7 days", "Previous 30 days", "Older"];
  order.forEach((label) => {
    const items = filtered.filter((c) => groupByDate(c) === label);
    if (items.length) groups.push({ label, items });
  });

  if (!sidebarOpen) {
    return (
      <aside className="hidden md:flex w-[68px] shrink-0 flex-col items-center gap-3 py-4 border-r border-sidebar-border bg-sidebar">
        <button
          onClick={() => setSidebarOpen(true)}
          className="grid place-items-center w-10 h-10 rounded-xl text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
          aria-label="Open sidebar"
        >
          <PanelLeft className="w-5 h-5" />
        </button>
        <button
          onClick={() => newConversation()}
          className="grid place-items-center w-11 h-11 rounded-xl bg-primary text-primary-foreground shadow-sm hover:opacity-90 transition-opacity"
          aria-label="New chat"
        >
          <Plus className="w-5 h-5" />
        </button>
        <div className="mt-auto">
          <BQAvatar size={36} pulse={false} />
        </div>
      </aside>
    );
  }

  return (
    <aside className="hidden md:flex w-[280px] shrink-0 flex-col bg-sidebar border-r border-sidebar-border">
      {/* Brand */}
      <div className="flex items-center gap-2.5 px-4 h-16 border-b border-sidebar-border">
        <BQAvatar size={36} pulse={false} />
        <div className="flex-1 min-w-0">
          <p className="text-[15px] font-bold leading-tight text-sidebar-foreground">
            Bano Qabil <span className="text-primary">AI</span>
          </p>
          <p className="text-[11px] text-muted-foreground leading-tight">
            Alkhidmat Tech Assistant
          </p>
        </div>
        <TooltipProvider delayDuration={150}>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={() => setSidebarOpen(false)}
                className="grid place-items-center w-8 h-8 rounded-lg text-muted-foreground hover:bg-sidebar-accent transition-colors"
                aria-label="Collapse sidebar"
              >
                <PanelLeftClose className="w-[18px] h-[18px]" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom">Collapse</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>

      {/* New chat */}
      <div className="p-3">
        <Button
          onClick={() => newConversation()}
          className="w-full justify-start gap-2 h-10 rounded-xl bg-primary text-primary-foreground hover:opacity-90 font-medium"
        >
          <Plus className="w-[18px] h-[18px]" />
          New Chat
        </Button>
      </div>

      {/* Search */}
      <div className="px-3 pb-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search chats"
            className="w-full h-9 pl-9 pr-3 rounded-lg bg-secondary/70 text-sm text-foreground placeholder:text-muted-foreground outline-none border border-transparent focus:border-primary/40 focus:bg-background transition-colors"
          />
        </div>
      </div>

      {/* Conversations list */}
      <div className="flex-1 overflow-y-auto bq-scroll px-2 pb-3">
        {filtered.length === 0 ? (
          <div className="px-3 py-10 text-center">
            <div className="mx-auto mb-3 grid place-items-center w-12 h-12 rounded-2xl bg-secondary text-muted-foreground">
              <MessageSquare className="w-5 h-5" />
            </div>
            <p className="text-sm font-medium text-foreground">No chats yet</p>
            <p className="text-xs text-muted-foreground mt-1">
              Start a conversation with Bano Qabil AI.
            </p>
          </div>
        ) : (
          groups.map((g) => (
            <div key={g.label} className="mb-3">
              <p className="px-3 pt-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {g.label}
              </p>
              <div className="space-y-0.5">
                {g.items.map((c) => {
                  const active = c.id === activeId;
                  const isEditing = editingId === c.id;
                  return (
                    <div
                      key={c.id}
                      className={cn(
                        "group relative flex items-center gap-2 rounded-lg px-2.5 h-9 cursor-pointer transition-colors",
                        active
                          ? "bg-sidebar-accent text-sidebar-accent-foreground"
                          : "hover:bg-secondary/70 text-sidebar-foreground"
                      )}
                      onClick={() => !isEditing && selectConversation(c.id)}
                    >
                      <MessageSquare
                        className={cn(
                          "w-[15px] h-[15px] shrink-0",
                          active ? "text-primary" : "text-muted-foreground"
                        )}
                      />
                      {isEditing ? (
                        <input
                          autoFocus
                          value={draftTitle}
                          onChange={(e) => setDraftTitle(e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              renameConversation(c.id, draftTitle);
                              setEditingId(null);
                            } else if (e.key === "Escape") {
                              setEditingId(null);
                            }
                          }}
                          className="flex-1 min-w-0 bg-background border border-primary/40 rounded px-1.5 py-0.5 text-sm outline-none"
                        />
                      ) : (
                        <span className="flex-1 min-w-0 truncate text-sm">
                          {c.title}
                        </span>
                      )}
                      {isEditing ? (
                        <div className="flex items-center gap-0.5">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              renameConversation(c.id, draftTitle);
                              setEditingId(null);
                            }}
                            className="p-1 rounded hover:bg-primary/15 text-primary"
                            aria-label="Save"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingId(null);
                            }}
                            className="p-1 rounded hover:bg-destructive/15 text-muted-foreground"
                            aria-label="Cancel"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="hidden group-hover:flex items-center gap-0.5">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingId(c.id);
                              setDraftTitle(c.title);
                            }}
                            className="p-1 rounded hover:bg-primary/15 text-muted-foreground hover:text-primary"
                            aria-label="Rename"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteConversation(c.id);
                            }}
                            className="p-1 rounded hover:bg-destructive/15 text-muted-foreground hover:text-destructive"
                            aria-label="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer promo */}
      <div className="border-t border-sidebar-border p-3">
        <div className="rounded-xl bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border border-primary/15 p-3">
          <div className="flex items-center gap-2 mb-1.5">
            <Sparkles className="w-4 h-4 text-primary" />
            <p className="text-xs font-semibold text-foreground">Bano Qabil 5.0</p>
          </div>
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            AI-powered courses now open. Free IT & AI training for Pakistani youth.
          </p>
        </div>
      </div>
    </aside>
  );
}
