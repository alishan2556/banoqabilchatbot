import { NextRequest } from "next/server";
import ZAI from "z-ai-web-dev-sdk";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface IncomingMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

let zaiPromise: Promise<unknown> | null = null;
async function getZAI() {
  if (!zaiPromise) {
    // @ts-expect-error - SDK default export shape
    zaiPromise = ZAI.create();
  }
  return zaiPromise;
}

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

  const userMessages = Array.isArray(body.messages) ? body.messages : [];
  const systemPrompt =
    body.system ||
    "You are Bano Qabil AI, a helpful assistant for Alkhidmat Bano Qabil — Pakistan's free IT & AI training program.";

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
        // @ts-expect-error - SDK instance type
        const zai = await getZAI();
        // @ts-expect-error - SDK call signature
        const upstream: ReadableStream<Uint8Array> | undefined =
          await zai.chat.completions.create({
            messages,
            stream: true,
            thinking: { type: "disabled" },
          });

        if (!upstream) {
          send({
            content:
              "I'm here to help with Bano Qabil's free IT & AI courses. What would you like to know?",
          });
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
          return;
        }

        const reader = upstream.getReader();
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
              send({ content: data });
            }
          }
        }

        controller.enqueue(encoder.encode("data: [DONE]\n\n"));
        controller.close();
      } catch (err) {
        const message = err instanceof Error ? err.message : "Unknown error";
        send({
          content: `⚠️ Sorry, I couldn't reach the AI service just now (${message}). Please try again.`,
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
