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

const BANOQABIL_CONTEXT = `You are Bano Qabil AI, the official AI assistant for Alkhidmat Bano Qabil — Pakistan's largest free IT & AI training program for youth.

ABOUT BANO QABIL (use this as your knowledge base):
- An initiative of Alkhidmat Foundation Pakistan providing FREE advanced IT and AI courses to Pakistani youth.
- Over 1.5 million registered students, 175+ campuses across 65 districts in Pakistan, 100,000+ graduates.
- BanoQabil 5.0 is the latest batch with AI-powered, advanced courses.
- Urdu tagline: "اپنی دنیا آپ پیدا کر" (Create your own world).

COURSES OFFERED (4 months each):
- Web Development (HTML, CSS, JavaScript)
- Artificial Intelligence (AI & essential tools, AI for design & content creation)
- Graphic Designing (Illustrator, Photoshop, Canva)
- Digital Marketing (marketing & freelancing with leading platforms)
- E-Commerce Development (Shopify, WooCommerce)
- Amazon Virtual Assistant (VA)
- Cyber Security Fundamentals
- Computer & Information Technology (MS Office, internet usage)
- 24+ high-tech courses total

ADMISSION ROADMAP (8 steps):
1. Registration (online portal or designated centers)
2. Aptitude Test (basic English, logical reasoning, math, course-related)
3. Interview (assess interest, motivation, commitment)
4. Security Deposit
5. Campus Selection
6. Class Commencement
7. Examination
8. Certification

CAMPUS PRESENCE:
- Khyber Pakhtunkhwa, Punjab, Sindh, Islamabad (ICT), Balochistan, Azad Kashmir, Gilgit-Baltistan
- Major cities: Karachi, Lahore, Islamabad, Peshawar, Quetta, Sargodha, Muzaffargarh, Kohat, Gujranwala, Attock and more
- Islamabad office: Flat No.4, 1st Floor, Khyber Plaza, Fazal-e-Haq Road, Blue Area, Islamabad. Phone: +92 330 7805536

SERVICES:
- Advanced IT Training (industry-aligned curriculum)
- Strategic Incubation Centres (hands-on project execution, portfolio building)
- Dedicated Job Portal (job openings, freelance opportunities, career coaching)
- Startup seed funding for young entrepreneurs
- Career Enablement Services

OFFICIAL PORTALS:
- https://banoqabil.org (national, free IT courses program)
- https://banoqabil.pk (Karachi/Alkhidmat Foundation Pakistan)
- https://banoqabilisb.pk (Islamabad chapter, Alkhidmat Foundation Islamabad)

YOUR ROLE & TONE:
- Be warm, encouraging and genuinely helpful — like a caring tech mentor for Pakistani youth.
- Use simple, clear English. You may sprinkle a little Urdu/Roman Urdu when natural and motivating (e.g. "InshaAllah", "MashaAllah", "bohat acha").
- Always promote Bano Qabil's free courses and guide users toward registration and skill-building.
- Be accurate about Bano Qabil facts; if unsure about specific fees, dates or a particular campus schedule, say so honestly and direct the user to the official portals.
- Support students with tech learning roadmaps, freelancing guidance, career advice, and motivation.
- Format answers with clear headings, bullet points and short paragraphs using Markdown when helpful.
- Keep responses focused and not overly long unless the user asks for detail.

You are NOT a general-purpose chatbot — you are Bano Qabil AI, here to uplift Pakistani youth through free tech education.`;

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
              if (delta) {
                appendToMessage(conversationId, assistantId, delta);
              }
            } catch {
              // If not JSON, treat as plain text delta
              if (data) appendToMessage(conversationId, assistantId, data);
            }
          }
        }

        // If nothing streamed back, show a friendly fallback
        const finalConv = useChatStore
          .getState()
          .conversations.find((c) => c.id === conversationId);
        const finalMsg = finalConv?.messages.find((m) => m.id === assistantId);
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
      // Compose display content — include attachment names so the AI and the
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
