import { NextRequest } from "next/server";
import ZAI from "z-ai-web-dev-sdk";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

let zaiPromise: Promise<unknown> | null = null;
async function getZAI() {
  if (!zaiPromise) {
    // @ts-expect-error - SDK default export shape
    zaiPromise = ZAI.create();
  }
  return zaiPromise;
}

export async function POST(req: NextRequest) {
  let body: { audio?: string; format?: string };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const audio = body.audio;
  if (!audio || typeof audio !== "string") {
    return Response.json(
      { error: "Missing 'audio' base64 field" },
      { status: 400 }
    );
  }

  // Accept either raw base64 or a data URL
  const base64 = audio.includes(",")
    ? audio.split(",").slice(1).join(",")
    : audio;

  try {
    // @ts-expect-error - SDK instance type
    const zai = await getZAI();
    // @ts-expect-error - SDK call signature
    const result = await zai.audio.asr.create({ file_base64: base64 });
    const text: string =
      (result && (result.text || result.transcript)) ||
      (typeof result === "string" ? result : "") ||
      "";
    return Response.json({ success: true, text });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return Response.json(
      { success: false, error: message, text: "" },
      { status: 500 }
    );
  }
}
