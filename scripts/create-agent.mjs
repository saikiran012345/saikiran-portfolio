// Creates the live voice guide in your ElevenLabs account, or updates it if it already exists.
// Run with: npm run voice:agent
import { appendFile, readFile, writeFile } from "node:fs/promises";
import { guideFirstMessage, guidePrompt } from "../lib/guide-prompt.ts";
import { guideSections } from "../lib/guide-sections.ts";
import { site } from "../lib/site.ts";
import { elevenlabs, envFile, loadEnv } from "./env.mjs";

const { apiKey, voiceId, agentId } = loadEnv();

// Client tools: the guide calls these and the visitor's browser runs them (components/VoiceGuide.tsx).
const str = (description) => ({ type: "string", description });
const toolConfigs = [
  {
    type: "client",
    name: "show_section",
    description:
      "Scrolls the visitor's screen to a section of the portfolio, or opens Sai Kiran's resume or certificate. Use it whenever you talk about a part of the page or the visitor asks to see something.",
    expects_response: true,
    response_timeout_secs: 5,
    parameters: {
      type: "object",
      required: ["section"],
      properties: {
        section: {
          type: "string",
          description: `Which part to show: ${guideSections.map((s) => `${s.key} (${s.name})`).join(", ")}.`,
          enum: guideSections.map((s) => s.key),
        },
      },
    },
  },
  {
    type: "client",
    name: "show_agent",
    description: "Opens one of the three agent cards and replays its run from the first step. Returns the steps, what it takes over and its result.",
    expects_response: true,
    response_timeout_secs: 8,
    parameters: {
      type: "object",
      required: ["agent"],
      properties: {
        agent: {
          type: "string",
          description: "orders (order to invoice), collections (payment collection) or leads (lead to appointment)",
          enum: ["orders", "collections", "leads"],
        },
      },
    },
  },
  {
    type: "client",
    name: "show_process_step",
    description: "Brings one of the four steps of how Sai Kiran works into view and outlines it.",
    expects_response: true,
    response_timeout_secs: 5,
    parameters: {
      type: "object",
      required: ["step"],
      properties: { step: { type: "number", description: "Step number, 1 to 4" } },
    },
  },
  {
    type: "client",
    name: "set_calculator",
    description:
      "Moves the savings calculator sliders, one after another, to the given values and returns the results now on screen.",
    expects_response: true,
    response_timeout_secs: 10,
    parameters: {
      type: "object",
      required: ["tasks_per_day", "minutes_per_task", "staff_cost_per_hour", "agent_cost_per_task"],
      properties: {
        tasks_per_day: { type: "number", description: "Tasks handled per day, 10 to 500, in steps of 10" },
        minutes_per_task: { type: "number", description: "Minutes a person spends on each task, 1 to 30" },
        staff_cost_per_hour: { type: "number", description: "Staff cost per hour in rupees, 60 to 600, in steps of 10" },
        agent_cost_per_task: { type: "number", description: "Agent running cost per task in rupees, 1 to 25" },
      },
    },
  },
  {
    type: "client",
    name: "show_walkthrough_scene",
    description:
      "Shows one scene of the walkthrough with the recorded voice paused, so you can explain it yourself. Returns the scene's headline and what it says.",
    expects_response: true,
    response_timeout_secs: 5,
    parameters: {
      type: "object",
      required: ["scene"],
      properties: { scene: { type: "number", description: "Scene number, 1 to 5" } },
    },
  },
  {
    type: "client",
    name: "scroll_page",
    description: "Scrolls the visitor's page a little up or down.",
    expects_response: true,
    response_timeout_secs: 3,
    parameters: {
      type: "object",
      required: ["direction"],
      properties: { direction: { type: "string", description: "up or down", enum: ["up", "down"] } },
    },
  },
  {
    type: "client",
    name: "save_visitor_details",
    description:
      "Saves details the visitor has shared so Sai Kiran can follow up. Call it whenever you learn something new; include only the fields you learned.",
    expects_response: true,
    response_timeout_secs: 5,
    parameters: {
      type: "object",
      required: [],
      properties: {
        visitor_type: str("hiring, business or other"),
        visitor_name: str("The visitor's name"),
        company: str("Company the visitor is hiring for"),
        hiring_role: str("Role they are hiring for"),
        business_name: str("Name of the visitor's business"),
        business_category: str("What kind of business it is and what it sells or does"),
        main_problem: str("Where the team loses the most time, or what keeps going wrong, in the visitor's words"),
        phone_number: str("Phone number the visitor agreed to be called on"),
        email: str("The visitor's email address"),
        agreed_to_call: str("yes if the visitor clearly agreed to a follow-up call, otherwise no"),
      },
    },
  },
];

// Create each tool once, then keep it up to date by name.
const { tools: existing = [] } = await (await elevenlabs(apiKey, "/v1/convai/tools")).json();
const toolIds = [];
for (const tool_config of toolConfigs) {
  const found = existing.find((t) => t.tool_config?.name === tool_config.name);
  const response = found
    ? await elevenlabs(apiKey, `/v1/convai/tools/${found.id}`, { method: "PATCH", body: JSON.stringify({ tool_config }) })
    : await elevenlabs(apiKey, "/v1/convai/tools", { method: "POST", body: JSON.stringify({ tool_config }) });
  const { id } = await response.json();
  toolIds.push(id);
  console.log(`${found ? "Updated" : "Created"} tool ${tool_config.name} (${id})`);
}

const body = {
  name: `${site.name} website guide`,
  conversation_config: {
    agent: {
      first_message: guideFirstMessage,
      language: "en",
      prompt: { prompt: guidePrompt, llm: "gemini-2.5-flash", tool_ids: toolIds },
    },
    tts: { voice_id: voiceId },
  },
  platform_settings: {
    // Visitors can only connect with a short-lived token from our own server.
    auth: { enable_auth: true },
    // Pulled out of each conversation and shown in the ElevenLabs conversation history.
    // Pulled out of each conversation; also included in the email Sai Kiran gets after each call.
    data_collection: {
      visitor_type: { type: "string", description: "hiring if the visitor is a recruiter or hiring, business if they run or manage a business, otherwise other." },
      visitor_name: { type: "string", description: "The visitor's name, if they gave it." },
      company: { type: "string", description: "The company the visitor is hiring for, if given." },
      hiring_role: { type: "string", description: "The role the visitor is hiring for, if given." },
      business_name: { type: "string", description: "The name of the visitor's business, if given." },
      business_category: { type: "string", description: "What kind of business it is and what it sells or does." },
      main_problem: { type: "string", description: "Where the visitor's team loses the most time, or what keeps going wrong, in one sentence." },
      phone_number: { type: "string", description: "Phone number the visitor agreed to be called on, digits only." },
      email: { type: "string", description: "The visitor's email address, if given." },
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
