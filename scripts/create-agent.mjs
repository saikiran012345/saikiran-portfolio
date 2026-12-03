// Creates the live voice guide in your ElevenLabs account, or updates it if it already exists.
// Run with: npm run voice:agent
import { appendFile, readFile, writeFile } from "node:fs/promises";
import { guideFirstMessage, guidePrompt } from "../lib/guide-prompt.ts";
import { site } from "../lib/site.ts";
import { elevenlabs, envFile, loadEnv } from "./env.mjs";

const { apiKey, voiceId, agentId } = loadEnv();

const body = {
  name: `${site.name} website guide`,
  conversation_config: {
    agent: {
      first_message: guideFirstMessage,
      language: "en",
      prompt: { prompt: guidePrompt, llm: "gemini-2.5-flash" },
    },
    tts: { voice_id: voiceId },
  },
  platform_settings: {
    // Visitors can only connect with a short-lived token from our own server.
    auth: { enable_auth: true },
    // Pulled out of each conversation and shown in the ElevenLabs conversation history.
    data_collection: {
      visitor_name: { type: "string", description: "The visitor's name, if they gave it." },
      business_name: { type: "string", description: "The name of the visitor's business, if given." },
      business_type: { type: "string", description: "What the business sells or does." },
      phone_number: { type: "string", description: "Phone number the visitor agreed to be called on, digits only." },
      biggest_manual_task: { type: "string", description: "The routine task the visitor says takes the most staff time." },
      agreed_to_call: { type: "boolean", description: "True only if the visitor clearly agreed to receive a follow-up call." },
    },
  },
};

if (agentId) {
  const response = await elevenlabs(apiKey, `/v1/convai/agents/${agentId}`, { method: "PATCH", body: JSON.stringify(body) });
  await response.arrayBuffer(); // read the reply fully so the script exits straight away
  console.log(`Updated the voice guide (${agentId}).`);
} else {
  const response = await elevenlabs(apiKey, "/v1/convai/agents/create", { method: "POST", body: JSON.stringify(body) });
  const { agent_id: created } = await response.json();
  const current = await readFile(envFile, "utf8").catch(() => "");
  if (/^ELEVENLABS_AGENT_ID=.*$/m.test(current)) {
    await writeFile(envFile, current.replace(/^ELEVENLABS_AGENT_ID=.*$/m, `ELEVENLABS_AGENT_ID=${created}`));
  } else {
    await appendFile(envFile, `\nELEVENLABS_AGENT_ID=${created}\n`);
  }
  console.log(`Created the voice guide (${created}) and saved its ID to .env.local.`);
  console.log("Restart the site (npm run dev) so it picks up the new ID.");
}
