import { NextResponse } from "next/server";
import { outboundFirstMessage } from "@/lib/sales-agent";

export const dynamic = "force-dynamic";

const text = (value: unknown, max: number) => String(value ?? "").trim().slice(0, max);

const todayInIndia = () =>
  new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date());

// The "Talk to my sales agent" form posts here.
// With N8N_VOICE_DEMO_WEBHOOK_URL set, the lead goes to n8n, which saves it in HubSpot and starts the call.
// Without it, the call is started straight from here (handy before n8n is ready).
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const lead = {
    name: text(body.name, 120),
    phone: text(body.phone, 20).replace(/[\s-]/g, ""),
    email: text(body.email, 160).toLowerCase(),
    business: text(body.business, 160),
    website: text(body.website, 200),
    service: text(body.service, 80),
    budget: text(body.budget, 80),
    consent: Boolean(body.consent),
  };

  if (
    !lead.name ||
    !lead.business ||
    !/^\+\d{10,14}$/.test(lead.phone) ||
    !/^\S+@\S+\.\S+$/.test(lead.email) ||
    !lead.consent
  ) {
    return NextResponse.json({ error: "Missing or invalid fields" }, { status: 422 });
  }

  const dynamicVariables = {
    call_type: "outbound",
    lead_name: lead.name,
    lead_email: lead.email,
    lead_phone: lead.phone,
    business_name: lead.business,
    website: lead.website,
    service_interest: lead.service,
    monthly_budget: lead.budget,
    today_ist: todayInIndia(),
  };

  const n8nUrl = process.env.N8N_VOICE_DEMO_WEBHOOK_URL;
  if (n8nUrl) {
    const response = await fetch(n8nUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-demo-key": process.env.N8N_VOICE_DEMO_SECRET ?? "" },
      body: JSON.stringify({
        ...lead,
        first_message: outboundFirstMessage(lead.name.split(" ")[0]),
        dynamic_variables: dynamicVariables,
        submitted_at: new Date().toISOString(),
      }),
    });
    if (!response.ok) {
      console.error("n8n voice demo webhook failed:", response.status, await response.text());
      return NextResponse.json({ error: "upstream" }, { status: 502 });
    }
    return NextResponse.json({ ok: true, via: "n8n" });
  }

  const apiKey = process.env.ELEVENLABS_API_KEY;
  const agentId = process.env.ELEVENLABS_SALES_AGENT_ID;
  const phoneNumberId = process.env.ELEVENLABS_PHONE_NUMBER_ID;
  if (!apiKey || !agentId || !phoneNumberId) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }

  const response = await fetch("https://api.elevenlabs.io/v1/convai/twilio/outbound-call", {
    method: "POST",
    headers: { "xi-api-key": apiKey, "Content-Type": "application/json" },
    body: JSON.stringify({
      agent_id: agentId,
      agent_phone_number_id: phoneNumberId,
      to_number: lead.phone,
      conversation_initiation_client_data: {
        dynamic_variables: dynamicVariables,
        conversation_config_override: { agent: { first_message: outboundFirstMessage(lead.name.split(" ")[0]) } },
      },
    }),
  });
  if (!response.ok) {
    console.error("ElevenLabs outbound call failed:", response.status, await response.text());
    return NextResponse.json({ error: "upstream" }, { status: 502 });
  }
  return NextResponse.json({ ok: true, via: "direct" });
}
