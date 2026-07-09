"use client";

import { useCallback, useEffect, useRef } from "react";
import { Sidebar } from "./sidebar";
import { Header } from "./header";
import { WelcomeScreen } from "./welcome-screen";
import { ChatMessages } from "./chat-messages";
import { ChatInput, type Attachment } from "./chat-input";
import { Footer } from "./footer";
import { useChatStore } from "@/lib/chat-store";
import { useToast } from "@/hooks/use-toast";
import { BANOQABIL_KNOWLEDGE_BASE } from "@/lib/banoqabil-knowledge";

const BANOQABIL_CONTEXT = BANOQABIL_KNOWLEDGE_BASE;

/**
 * Strip text-based emoticons / kaomoji / ASCII faces from AI output.
 * Examples removed: ":)", ":(", ";)", ":-)", "; - ;", "(^_^)",
 * "(o_o)", "T_T", ">_<", "xD", ":P", ":D", ":O", etc.
 * Standard unicode emojis (🎓 ✨ 🚀) are preserved.
 *
 * IMPORTANT: Content inside fenced code blocks (``` ... ```) is NEVER
 * sanitized, so code snippets and Mermaid diagrams are preserved intact.
 */
function sanitizeResponse(text: string): string {
  // NOTE: Code fence normalization and auto-closing is handled by
  // normalizeMarkdown() in the MessageBubble component, which runs at
  // render time and handles mermaid blocks properly. Here we only
  // sanitize emoticons from prose text (outside code fences).

  // Split by fenced code blocks - only sanitize outside code blocks.
  // We use a simple split that handles both closed and unclosed fences.
  const parts = text.split(/(```[\s\S]*?(?:```|$))/g);
  const sanitized = parts
    .map((part) => {
      // If this part looks like a code block, return it unchanged.
      if (part.startsWith("```")) {
        return part;
      }
      // Otherwise, sanitize emoticons from the prose text.
      return part
        .replace(/—/g, "-")
        .replace(/–/g, "-")
        .replace(/[:;=8xX>][\-']?[\)DdPpOo\/\\|3Ss><]/g, "")
        .replace(/[\)DdPpOo\/\\|3Ss><][\-']?[:;=8xX<]/g, "")
        .replace(/[;:][\s-]*[;:]/g, "")
        .replace(
          /\([\s]*[\^_\-\.oO\*><][\s]*[_\-\.][\s]*[\^_\-\.oO\*><][\s]*[\);]*\)/g,
          ""
        )
        .replace(/[\^_\-\.oO\*><]{3,}/g, "")
        .replace(/\b;\s*(?=[\s.,!?]|$)/g, "")
        .replace(/[ \t]{2,}/g, " ")
        .replace(/\s+([.,!?])/g, "$1")
        .trim();
    })
    .join("");
  return sanitized;
}

export function AIAssistant() {
  const conversations = useChatStore((s) => s.conversations);
  const activeId = useChatStore((s) => s.activeId);
  const isGenerating = useChatStore((s) => s.isGenerating);
  const newConversation = useChatStore((s) => s.newConversation);
  const addMessage = useChatStore((s) => s.addMessage);
  const appendToMessage = useChatStore((s) => s.appendToMessage);
  const setGenerating = useChatStore((s) => s.setGenerating);

  const { toast } = useToast();
  const abortRef = useRef<AbortController | null>(null);

  // Ensure there's always an active conversation
  useEffect(() => {
    if (!activeId && conversations.length === 0) {
      newConversation();
    } else if (!activeId && conversations.length > 0) {
      useChatStore.getState().selectConversation(conversations[0].id);
    }
  }, [activeId, conversations.length, newConversation]);

  const active = useChatStore((s) => s.activeConversation());

  const runChat = useCallback(
    async (conversationId: string, userText: string) => {
      setGenerating(true);
      // create a placeholder assistant message
      const assistantId = addMessage(conversationId, {
        role: "assistant",
        content: "",
      });

      // Build message history from the conversation (including the new user msg)
      const conv = useChatStore
        .getState()
        .conversations.find((c) => c.id === conversationId);
      const history = (conv?.messages ?? []).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: history,
            system: BANOQABIL_CONTEXT,
          }),
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          throw new Error(`Request failed: ${res.status}`);
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          // Parse SSE-style chunks: lines starting with "data: "
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith("data:")) continue;
            const data = trimmed.slice(5).trim();
            if (!data || data === "[DONE]") continue;
            try {
              const parsed = JSON.parse(data);
              const delta = parsed.content ?? parsed.delta ?? "";
              // Append raw chunk WITHOUT per-chunk sanitization -
              // sanitizing per-chunk would strip space-only chunks and
              // merge words. We sanitize the full message at the end.
              if (delta) {
                appendToMessage(conversationId, assistantId, delta);
              }
            } catch {
              // If not JSON, treat as plain text delta
              if (data) {
                appendToMessage(conversationId, assistantId, data);
              }
            }
          }
        }

        // Final sanitization pass on the complete message to strip
        // emoticons/kaomoji and clean up whitespace.
        const finalConv = useChatStore
          .getState()
          .conversations.find((c) => c.id === conversationId);
        const finalMsg = finalConv?.messages.find((m) => m.id === assistantId);
        if (finalMsg && finalMsg.content) {
          const cleaned = sanitizeResponse(finalMsg.content);
          if (cleaned !== finalMsg.content) {
            useChatStore.getState().updateMessage(conversationId, assistantId, cleaned);
          }
        }

        // If nothing streamed back, show a friendly fallback
        if (finalMsg && !finalMsg.content) {
          appendToMessage(
            conversationId,
            assistantId,
            "I'm here to help you with Bano Qabil's free IT & AI courses, admissions, campuses and tech careers. Could you ask your question in a bit more detail?"
          );
        }
      } catch (err) {
        if ((err as Error).name === "AbortError") {
          appendToMessage(
            conversationId,
            assistantId,
            "\n\n_⏹ Generation stopped._"
          );
        } else {
          appendToMessage(
            conversationId,
            assistantId,
            "⚠️ Sorry, I couldn't connect to the AI service right now. Please try again in a moment."
          );
          toast({
            title: "Connection error",
            description: "The AI service is unavailable. Please retry.",
            variant: "destructive",
          });
        }
      } finally {
        setGenerating(false);
        abortRef.current = null;
      }
    },
    [addMessage, appendToMessage, setGenerating, toast]
  );

  const handleSend = useCallback(
    (text: string, attachments: Attachment[] = []) => {
      let convId = activeId;
      if (!convId) {
        convId = newConversation();
      }
      // Compose display content - include attachment names so the AI and the
      // chat history both know what the user shared.
      let content = text;
      if (attachments.length > 0) {
        const imgs = attachments.filter((a) => a.kind === "image");
        const files = attachments.filter((a) => a.kind === "file");
        const parts: string[] = [];
        if (imgs.length) {
          parts.push(
            `[Attached image${imgs.length > 1 ? "s" : ""}: ${imgs
              .map((i) => i.name)
              .join(", ")}]`
          );
        }
        if (files.length) {
          parts.push(
            `[Attached file${files.length > 1 ? "s" : ""}: ${files
              .map((f) => `${f.name} (${f.type})`)
              .join(", ")}]`
          );
        }
        content = (content ? content + "\n\n" : "") + parts.join("\n");
      }
      if (!content.trim()) return;
      addMessage(convId, { role: "user", content });
      runChat(convId, content);
    },
    [activeId, addMessage, newConversation, runChat]
  );

  const handleStop = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const handleNewChat = useCallback(() => {
    if (isGenerating) {
      abortRef.current?.abort();
    }
    newConversation();
  }, [isGenerating, newConversation]);

  const handleRegenerate = useCallback(() => {
    if (!active || isGenerating) return;
    // Find the last user message and re-run the assistant reply.
    const msgs = active.messages;
    let lastUserContent = "";
    for (let i = msgs.length - 1; i >= 0; i--) {
      if (msgs[i].role === "user") {
        lastUserContent = msgs[i].content;
        break;
      }
    }
    if (!lastUserContent) return;
    runChat(active.id, lastUserContent);
  }, [active, isGenerating, runChat]);

  const showWelcome = !active || active.messages.length === 0;

  return (
    <div className="bq-app-bg min-h-screen flex flex-col text-foreground">
      <div className="flex flex-1 min-h-0">
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <Header />
          <main className="flex-1 flex flex-col min-h-0">
            {showWelcome ? (
              <>
                <WelcomeScreen onPickPrompt={(p) => handleSend(p)} />
                <ChatInput
                  onSend={handleSend}
                  onStop={handleStop}
                  onNewChat={handleNewChat}
                  isGenerating={isGenerating}
                />
              </>
            ) : (
              <>
                <ChatMessages
                  messages={active!.messages}
                  isGenerating={isGenerating}
                  onRegenerate={handleRegenerate}
                />
                <ChatInput
                  onSend={handleSend}
                  onStop={handleStop}
                  onNewChat={handleNewChat}
                  isGenerating={isGenerating}
                  compact
                />
              </>
            )}
          </main>
        </div>
      </div>
      <Footer />
    </div>
  );
}
