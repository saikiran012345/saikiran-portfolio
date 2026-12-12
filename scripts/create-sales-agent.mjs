// Creates the sales voice agent (Riya) in your ElevenLabs account, or updates it if it already exists.
// It also creates the book_meeting tool (an n8n webhook) and links your imported Twilio number to the agent.
// Run with: npm run voice:sales-agent
import { appendFile, readFile, writeFile } from "node:fs/promises";
import {
  dynamicVariableDefaults,
  salesAgentFirstMessage,
  salesAgentName,
  salesAgentPrompt,
  salesDataCollection,
} from "../lib/sales-agent.ts";
import { elevenlabs, envFile, loadEnv } from "./env.mjs";

const { apiKey, voiceId } = loadEnv();
const agentId = process.env.ELEVENLABS_SALES_AGENT_ID || "";
const n8nBase = (process.env.N8N_BASE_URL || "").replace(/\/$/, "");
const n8nSecret = process.env.N8N_VOICE_DEMO_SECRET || "";
const phoneNumber = process.env.DEMO_PHONE_NUMBER || "+19494927551";

async function saveEnv(key, value) {
  const current = await readFile(envFile, "utf8").catch(() => "");
  const line = new RegExp(`^${key}=.*$`, "m");
  if (line.test(current)) await writeFile(envFile, current.replace(line, `${key}=${value}`));
  else await appendFile(envFile, `\n${key}=${value}\n`);
}

// 1. The booking tool. ElevenLabs calls the n8n webhook during the call and reads back its reply.
const toolIds = [];
if (n8nBase) {
  const tool_config = {
    type: "webhook",
    name: "book_meeting",
    description:
      "Books the free 30-minute strategy call in the agency calendar and sends the caller an invite. Returns booked true or false, and a suggested alternative time when the slot is taken.",
    response_timeout_secs: 20,
    api_schema: {
      url: `${n8nBase}/webhook/voice-demo-book`,
      method: "POST",
      // n8n rejects calls without this shared key, so only Riya can book.
      request_headers: n8nSecret ? { "x-demo-key": n8nSecret } : {},
      request_body_schema: {
        type: "object",
        required: ["name", "email", "start_time"],
        properties: {
          name: { type: "string", description: "Caller's full name" },
          email: { type: "string", description: "Caller's email, confirmed on the call" },
          phone: { type: "string", description: "Caller's phone number with country code, if known" },
          business_name: { type: "string", description: "Caller's business name" },
          start_time: {
            type: "string",
            description: "Meeting start in ISO 8601 with India offset, for example 2026-12-15T11:00:00+05:30",
          },
          notes: { type: "string", description: "One line on the business, goal and budget, for the team" },
        },
      },
    },
  };
  const { tools: existing = [] } = await (await elevenlabs(apiKey, "/v1/convai/tools")).json();
  const found = existing.find((t) => t.tool_config?.name === tool_config.name);
  const response = found
    ? await elevenlabs(apiKey, `/v1/convai/tools/${found.id}`, { method: "PATCH", body: JSON.stringify({ tool_config }) })
    : await elevenlabs(apiKey, "/v1/convai/tools", { method: "POST", body: JSON.stringify({ tool_config }) });
  const result = await response.json();
  if (!response.ok) throw new Error(`book_meeting tool failed: ${JSON.stringify(result)}`);
  const { id } = result;
  toolIds.push(id);
  console.log(`${found ? "Updated" : "Created"} tool book_meeting (${id}) -> ${tool_config.api_schema.url}`);
} else {
  console.warn("N8N_BASE_URL is not set, so the agent is created without the booking tool. Add it to .env.local and run this again.");
}

// 2. The agent itself.
const body = {
  name: `${salesAgentName} - agency sales agent (demo)`,
  conversation_config: {
    agent: {
      first_message: salesAgentFirstMessage,
      language: "en",
      prompt: { prompt: salesAgentPrompt, llm: "gemini-2.5-flash", tool_ids: toolIds, built_in_tools: {
          end_call: { name: "end_call", description: "Ends the call once the conversation is finished.", params: { system_tool_type: "end_call" } },
        },
      },
      dynamic_variables: { dynamic_variable_placeholders: dynamicVariableDefaults },
    },
    tts: { voice_id: voiceId },
  },
  platform_settings: {
    data_collection: salesDataCollection,
    // Lets the website give outbound calls their own opening line.
    overrides: { conversation_config_override: { agent: { first_message: true } } },
  },
};

let id = agentId;
if (id) {
  const response = await elevenlabs(apiKey, `/v1/convai/agents/${id}`, { method: "PATCH", body: JSON.stringify(body) });
  await response.arrayBuffer();
  console.log(`Updated the sales agent (${id}).`);
} else {
  const response = await elevenlabs(apiKey, "/v1/convai/agents/create", { method: "POST", body: JSON.stringify(body) });
  ({ agent_id: id } = await response.json());
  await saveEnv("ELEVENLABS_SALES_AGENT_ID", id);
  console.log(`Created the sales agent (${id}) and saved ELEVENLABS_SALES_AGENT_ID to .env.local.`);
}

// 3. Link the Twilio number, once it has been imported in ElevenLabs (Agents > Phone numbers > Import).
const numbers = await (await elevenlabs(apiKey, "/v1/convai/phone-numbers")).json();
const list = Array.isArray(numbers) ? numbers : numbers.phone_numbers ?? [];
const number = list.find((n) => n.phone_number?.replace(/\s/g, "") === phoneNumber);
if (!number) {
  console.warn(`${phoneNumber} is not imported in ElevenLabs yet. Import it from Twilio, then run this again to link it.`);
} else {
  const response = await elevenlabs(apiKey, `/v1/convai/phone-numbers/${number.phone_number_id}`, {
    method: "PATCH",
    body: JSON.stringify({ agent_id: id }),
  });
  await response.arrayBuffer();
  await saveEnv("ELEVENLABS_PHONE_NUMBER_ID", number.phone_number_id);
  console.log(`Linked ${phoneNumber} to the agent for inbound calls and saved ELEVENLABS_PHONE_NUMBER_ID.`);
}
