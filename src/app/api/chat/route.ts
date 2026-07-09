import { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface IncomingMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

const API_KEY = process.env.ZAI_API_KEY || "";
const BASE_URL = process.env.ZAI_BASE_URL || "https://api.deepseek.com";
const MODEL = process.env.ZAI_MODEL || "deepseek-chat";

function sseEncode(payload: unknown): string {
  return `data: ${JSON.stringify(payload)}\n\n`;
}

export async function POST(req: NextRequest) {
  let body: { messages?: IncomingMessage[]; system?: string };
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (!API_KEY) {
    return new Response(
      JSON.stringify({ error: "ZAI_API_KEY is not configured in .env" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }

  const userMessages = Array.isArray(body.messages) ? body.messages : [];
  const systemPrompt =
    body.system ||
    "You are Bano Qabil AI, a helpful assistant for Alkhidmat Bano Qabil.";

  // Compose messages: system first, then the conversation history.
  // Cap history to last 20 messages to stay within token limits.
  const trimmed = userMessages.slice(-20);
  const messages = [
    { role: "system" as const, content: systemPrompt },
    ...trimmed.map((m) => ({
      role: m.role === "system" ? ("user" as const) : m.role,
      content: m.content,
    })),
  ];

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (obj: unknown) =>
        controller.enqueue(encoder.encode(sseEncode(obj)));

      try {
        const res = await fetch(`${BASE_URL}/chat/completions`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${API_KEY}`,
          },
          body: JSON.stringify({
            model: MODEL,
            messages,
            stream: true,
            temperature: 0.8,
            top_p: 0.9,
          }),
        });

        if (!res.ok) {
          const errText = await res.text();
          throw new Error(`API ${res.status}: ${errText.slice(0, 300)}`);
        }

        if (!res.body) {
          throw new Error("No response body from API");
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          // SSE upstream lines start with "data:"
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            const trimmedLine = line.trim();
            if (!trimmedLine.startsWith("data:")) continue;
            const data = trimmedLine.slice(5).trim();
            if (!data) continue;
            if (data === "[DONE]") continue;
            try {
              const parsed = JSON.parse(data);
              const delta =
                parsed?.choices?.[0]?.delta?.content ??
                parsed?.choices?.[0]?.message?.content ??
                parsed?.content ??
                parsed?.delta ??
                "";
              if (delta) send({ content: delta });
            } catch {
              // Plain text fallback
              if (data) send({ content: data });
            }
          }
        }

        controller.enqueue(encoder.encode("data: [DONE]\n\n"));
        controller.close();
      } catch (err) {
        const message = err instanceof Error ? err.message : "Unknown error";
        send({
          content: `Sorry, I couldn't connect right now (${message}). Please try again in a moment.`,
        });
        controller.enqueue(encoder.encode("data: [DONE]\n\n"));
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
