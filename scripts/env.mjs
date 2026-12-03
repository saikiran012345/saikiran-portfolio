import { existsSync } from "node:fs";
import path from "node:path";

export const root = path.resolve(import.meta.dirname, "..");
export const envFile = path.join(root, ".env.local");

export function loadEnv() {
  if (existsSync(envFile)) process.loadEnvFile(envFile);
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    console.error(
      "ELEVENLABS_API_KEY is missing.\nCopy .env.example to .env.local, paste your ElevenLabs API key into it, and run this again.",
    );
    process.exit(1);
  }
  return {
    apiKey,
    voiceId: process.env.ELEVENLABS_VOICE_ID || "cjVigY5qzO86Huf0OWal",
    agentId: process.env.ELEVENLABS_AGENT_ID || "",
  };
}

export async function elevenlabs(apiKey, route, init = {}) {
  const response = await fetch(`https://api.elevenlabs.io${route}`, {
    signal: AbortSignal.timeout(90_000),
    ...init,
    headers: { "xi-api-key": apiKey, "Content-Type": "application/json", ...init.headers },
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`ElevenLabs returned ${response.status} for ${route}\n${detail}`);
  }
  return response;
}
