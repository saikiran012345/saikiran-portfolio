import { after, NextResponse } from "next/server";
import { detailsTable, emailConfigured, escapeHtml, indianTime, sendEmail } from "@/lib/email";
import { guideSections } from "@/lib/guide-sections";

// When a voice guide conversation ends, the browser sends its conversation id here.
// We fetch the real transcript and ElevenLabs' analysis from the ElevenLabs API (so a
// stranger cannot post fake transcripts to Sai Kiran's inbox) and email both to him.

export const maxDuration = 120;

type Turn = {
  role?: string;
  message?: string | null;
  time_in_call_secs?: number;
  tool_calls?: { tool_name?: string; params_as_json?: string }[] | null;
};
type Conversation = {
  agent_id?: string;
  status?: string;
  transcript?: Turn[];
  metadata?: { start_time_unix_secs?: number; call_duration_secs?: number };
  analysis?: {
    transcript_summary?: string;
    data_collection_results?: Record<string, { value?: unknown }>;
  } | null;
};

const sent = new Set<string>(); // best effort: stops the same call being emailed twice by one server instance

const labels: Record<string, string> = {
  visitor_type: "Visitor is",
  visitor_name: "Name",
  business_name: "Business",
  business_category: "Category",
  business_type: "What the business does",
  main_problem: "Problem they face",
  biggest_manual_task: "Biggest manual task",
  phone_number: "Phone",
  email: "Email",
  agreed_to_call: "Agreed to a call",
  hiring_role: "Role they are hiring for",
  company: "Company",
};

const clock = (secs = 0) => `${Math.floor(secs / 60)}:${String(Math.floor(secs % 60)).padStart(2, "0")}`;

async function fetchConversation(id: string, apiKey: string) {
  const res = await fetch(`https://api.elevenlabs.io/v1/convai/conversations/${encodeURIComponent(id)}`, {
    headers: { "xi-api-key": apiKey },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`ElevenLabs returned ${res.status} for conversation ${id}`);
  return (await res.json()) as Conversation;
}

async function waitForAnalysis(id: string, apiKey: string) {
  // Analysis is ready a few seconds after the call ends. If the visitor closed the tab
  // mid-call, ElevenLabs needs a little longer to notice the call is over.
  const deadline = Date.now() + 100_000;
  let convo = await fetchConversation(id, apiKey);
  while (convo.status !== "done" && convo.status !== "failed" && Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 6000));
    convo = await fetchConversation(id, apiKey);
  }
  return convo;
}

function toolNote(call: { tool_name?: string; params_as_json?: string }) {
  if (call.tool_name !== "show_section") return null;
  try {
    const key = JSON.parse(call.params_as_json || "{}").section;
    const section = guideSections.find((s) => s.key === key);
    return section ? `showed "${section.name}"` : null;
  } catch {
    return null;
  }
}

async function report(id: string, clientDetails: Record<string, string>) {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey || !emailConfigured()) return;

  const convo = await waitForAnalysis(id, apiKey);
  if (process.env.ELEVENLABS_AGENT_ID && convo.agent_id !== process.env.ELEVENLABS_AGENT_ID) return;

  const turns = (convo.transcript ?? []).filter((t) => t.message?.trim() || t.tool_calls?.length);
  if (!turns.some((t) => t.role === "user" && t.message?.trim())) return; // the visitor never spoke

  // Details: what ElevenLabs extracted from the call, topped up by what the guide saved during it.
  const extracted: Record<string, string> = {};
  for (const [k, v] of Object.entries(convo.analysis?.data_collection_results ?? {})) {
    if (v?.value !== null && v?.value !== undefined && String(v.value).trim() !== "") extracted[k] = String(v.value);
  }
  const merged = { ...extracted, ...clientDetails };
  const rows: [string, string][] = Object.entries(merged)
    .filter(([k]) => k in labels)
    .map(([k, v]) => [labels[k], v === "true" ? "Yes" : v === "false" ? "No" : v]);

  const started = convo.metadata?.start_time_unix_secs ? new Date(convo.metadata.start_time_unix_secs * 1000) : new Date();
  const callRows: [string, string][] = [
    ["When", indianTime(started)],
    ["Length", clock(convo.metadata?.call_duration_secs)],
    ["Conversation id", id],
  ];

  const summary = convo.analysis?.transcript_summary?.trim();
  const who = merged.visitor_name || "A visitor";
  const biz = merged.business_name ? `, ${merged.business_name}` : merged.company ? `, ${merged.company}` : "";

  const textLines: string[] = [];
  for (const t of turns) {
    if (t.message?.trim()) textLines.push(`[${clock(t.time_in_call_secs)}] ${t.role === "user" ? "Visitor" : "Guide"}: ${t.message.trim()}`);
    for (const note of (t.tool_calls ?? []).map(toolNote)) if (note) textLines.push(`        (guide ${note})`);
  }
  const transcriptText = textLines.join("\n");

  const transcriptHtml = turns
    .map((t) => {
      const visitor = t.role === "user";
      const notes = (t.tool_calls ?? []).map(toolNote).filter(Boolean) as string[];
      const msg = t.message?.trim()
        ? `<p style="margin:0 0 2px"><span style="color:#888;font-size:12px">${clock(t.time_in_call_secs)}</span> <b style="color:${visitor ? "#1a4fb4" : "#1d7a66"}">${visitor ? "Visitor" : "Guide"}:</b> ${escapeHtml(t.message.trim())}</p>`
        : "";
      const tools = notes.map((n) => `<p style="margin:0 0 2px;color:#888;font-size:12px;font-style:italic">Guide ${escapeHtml(n)}</p>`).join("");
      return `<div style="margin:0 0 8px">${msg}${tools}</div>`;
    })
    .join("");

  await sendEmail({
    subject: `AI guide conversation: ${who}${biz}`,
    replyTo: merged.email?.includes("@") ? merged.email : undefined,
    text: [
      "New conversation with the AI guide on your portfolio.",
      "",
      summary ? `SUMMARY\n${summary}\n` : "",
      rows.length ? `DETAILS\n${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n` : "DETAILS\nThe visitor did not share contact or business details.\n",
      `CALL\n${callRows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n`,
      `TRANSCRIPT\n${transcriptText}`,
    ].join("\n"),
    html: `<div style="font-family:Arial,sans-serif;font-size:14px;color:#111;max-width:680px">
<p>New conversation with the AI guide on your portfolio.</p>
${summary ? `<h3 style="margin:18px 0 6px">Summary</h3><p style="margin:0">${escapeHtml(summary)}</p>` : ""}
<h3 style="margin:18px 0 6px">Details</h3>
${rows.length ? detailsTable(rows) : "<p style='margin:0'>The visitor did not share contact or business details.</p>"}
${merged.phone_number ? `<p><a href="tel:${escapeHtml(merged.phone_number)}">Call ${escapeHtml(who)}</a></p>` : ""}
<h3 style="margin:18px 0 6px">Call</h3>
${detailsTable(callRows)}
<h3 style="margin:18px 0 6px">Transcript</h3>
${transcriptHtml}
</div>`,
  });
}

export async function POST(request: Request) {
  let body: { conversationId?: unknown; details?: unknown };
  try {
    body = JSON.parse(await request.text());
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const id = typeof body.conversationId === "string" ? body.conversationId.trim() : "";
  if (!/^[A-Za-z0-9_-]{8,80}$/.test(id)) return NextResponse.json({ error: "Invalid conversation" }, { status: 422 });
  if (sent.has(id)) return NextResponse.json({ ok: true });
  sent.add(id);

  const details: Record<string, string> = {};
  if (body.details && typeof body.details === "object") {
    for (const [k, v] of Object.entries(body.details as Record<string, unknown>).slice(0, 20)) {
      if (k in labels && (typeof v === "string" || typeof v === "number" || typeof v === "boolean")) {
        details[k] = String(v).slice(0, 300);
      }
    }
  }

  after(async () => {
    try {
      await report(id, details);
      console.log("GUIDE_REPORT_DONE", id);
    } catch (error) {
      sent.delete(id);
      console.error("Could not email guide conversation", error);
    }
  });
  return NextResponse.json({ ok: true });
}
