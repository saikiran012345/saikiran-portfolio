import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// Hands the browser a short-lived token so the API key never leaves the server.
export async function GET() {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  const agentId = process.env.ELEVENLABS_AGENT_ID;
  if (!apiKey || !agentId) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }

  const response = await fetch(
    `https://api.elevenlabs.io/v1/convai/conversation/token?agent_id=${encodeURIComponent(agentId)}`,
    { headers: { "xi-api-key": apiKey }, cache: "no-store" },
  );
  if (!response.ok) {
    console.error("ElevenLabs token request failed:", response.status, await response.text());
    return NextResponse.json({ error: "upstream" }, { status: 502 });
  }
  const { token } = await response.json();
  return NextResponse.json({ token });
}
