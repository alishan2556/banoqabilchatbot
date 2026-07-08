"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ChatMessage, Conversation } from "./chat-types";

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);

function makeTitle(text: string): string {
  const clean = text.trim().replace(/\s+/g, " ");
  if (clean.length <= 38) return clean || "New chat";
  return clean.slice(0, 38) + "…";
}

interface ChatState {
  conversations: Conversation[];
  activeId: string | null;
  isGenerating: boolean;
  sidebarOpen: boolean;
  searchQuery: string;

  // selectors
  activeConversation: () => Conversation | null;

  // actions
  newConversation: () => string;
  selectConversation: (id: string) => void;
  deleteConversation: (id: string) => void;
  renameConversation: (id: string, title: string) => void;
  clearAll: () => void;

  addMessage: (conversationId: string, message: Omit<ChatMessage, "id" | "createdAt">) => string;
  appendToMessage: (conversationId: string, messageId: string, chunk: string) => void;
  updateMessage: (conversationId: string, messageId: string, content: string) => void;

  setGenerating: (v: boolean) => void;
  setSidebarOpen: (v: boolean) => void;
  setSearchQuery: (q: string) => void;
}

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      conversations: [],
      activeId: null,
      isGenerating: false,
      sidebarOpen: true,
      searchQuery: "",

      activeConversation: () => {
        const { conversations, activeId } = get();
        if (!activeId) return null;
        return conversations.find((c) => c.id === activeId) ?? null;
      },

      newConversation: () => {
        const id = uid();
        const conv: Conversation = {
          id,
          title: "New chat",
          messages: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        set((s) => ({
          conversations: [conv, ...s.conversations],
          activeId: id,
        }));
        return id;
      },

      selectConversation: (id) => set({ activeId: id }),

      deleteConversation: (id) =>
        set((s) => {
          const conversations = s.conversations.filter((c) => c.id !== id);
          const activeId =
            s.activeId === id ? conversations[0]?.id ?? null : s.activeId;
          return { conversations, activeId };
        }),

      renameConversation: (id, title) =>
        set((s) => ({
          conversations: s.conversations.map((c) =>
            c.id === id ? { ...c, title: title || "Untitled" } : c
          ),
        })),

      clearAll: () => set({ conversations: [], activeId: null }),

      addMessage: (conversationId, message) => {
        const id = uid();
        const full: ChatMessage = {
          ...message,
          id,
          createdAt: Date.now(),
        };
        set((s) => ({
          conversations: s.conversations.map((c) =>
            c.id === conversationId
              ? {
                  ...c,
                  messages: [...c.messages, full],
                  updatedAt: Date.now(),
                  title:
                    c.messages.length === 0 && message.role === "user"
                      ? makeTitle(message.content)
                      : c.title,
                }
              : c
          ),
        }));
        return id;
      },

      appendToMessage: (conversationId, messageId, chunk) =>
        set((s) => ({
          conversations: s.conversations.map((c) =>
            c.id === conversationId
              ? {
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === messageId
                      ? { ...m, content: m.content + chunk }
                      : m
                  ),
                  updatedAt: Date.now(),
                }
              : c
          ),
        })),

      updateMessage: (conversationId, messageId, content) =>
        set((s) => ({
          conversations: s.conversations.map((c) =>
            c.id === conversationId
              ? {
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === messageId ? { ...m, content } : m
                  ),
                }
              : c
          ),
        })),

      setGenerating: (v) => set({ isGenerating: v }),
      setSidebarOpen: (v) => set({ sidebarOpen: v }),
      setSearchQuery: (q) => set({ searchQuery: q }),
    }),
    {
      name: "banoqabil-ai-chat",
      partialize: (s) => ({
        conversations: s.conversations,
        activeId: s.activeId,
        sidebarOpen: s.sidebarOpen,
      }),
    }
  )
);
