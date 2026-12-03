import { NextResponse } from "next/server";
import { detailsTable, emailConfigured, escapeHtml, indianTime, sendEmail } from "@/lib/email";

type Lead = Record<string, string | boolean>;

const text = (value: unknown, max: number) => String(value ?? "").trim().slice(0, max);

// Where leads are stored:
// 1. A Redis database (Upstash, added from the Vercel Marketplace) when its REST env vars exist.
//    Leads are pushed onto the "leads" list, newest first.
// 2. On Vercel without a database, the lead is written to the runtime logs so it is not lost silently.
// 3. Locally, data/leads.json.
async function saveLead(lead: Lead) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    const res = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(["LPUSH", "leads", JSON.stringify(lead)]),
    });
    if (!res.ok) throw new Error(`Lead store returned ${res.status}`);
    return;
  }

  if (process.env.VERCEL) {
    console.log("NEW_LEAD", JSON.stringify(lead));
    return;
  }

  const { mkdir, readFile, writeFile } = await import("node:fs/promises");
  const path = await import("node:path");
  const file = path.join(process.cwd(), "data", "leads.json");
  await mkdir(path.dirname(file), { recursive: true });
  let leads: unknown[] = [];
  try {
    leads = JSON.parse(await readFile(file, "utf8"));
  } catch {
    // First lead: the file does not exist yet.
  }
  leads.push(lead);
  await writeFile(file, JSON.stringify(leads, null, 2));
}

// Emails each callback request to Sai Kiran (lib/email.ts).
async function emailLead(lead: Lead) {
  if (!emailConfigured()) return false;
  const rows: [string, string][] = [
    ["Name", String(lead.name)],
    ["Business", String(lead.business)],
    ["Phone", String(lead.phone)],
    ["Email", String(lead.email || "Not given")],
    ["Where the time goes", String(lead.task)],
    ["Notes", String(lead.notes || "None")],
    ["Received", indianTime(new Date(String(lead.receivedAt)))],
  ];
  return sendEmail({
    subject: `Callback request: ${lead.name}, ${lead.business}`,
    text: rows.map(([k, v]) => `${k}: ${v}`).join("\n"),
    html: `<p>New callback request from your portfolio.</p>${detailsTable(rows)}<p><a href="tel:${escapeHtml(String(lead.phone))}">Call ${escapeHtml(String(lead.name))}</a></p>`,
    replyTo: lead.email ? String(lead.email) : undefined,
  });
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const lead = {
    name: text(body.name, 120),
    business: text(body.business, 160),
    phone: text(body.phone, 20).replace(/[\s-]/g, ""),
    email: text(body.email, 160),
    task: text(body.task, 120),
    notes: text(body.notes, 1000),
    consent: Boolean(body.consent),
    receivedAt: new Date().toISOString(),
  };

  if (!lead.name || !lead.business || !/^\+?\d{10,14}$/.test(lead.phone) || !lead.consent) {
    return NextResponse.json({ error: "Missing or invalid fields" }, { status: 422 });
  }

  // Save and email side by side. The request counts as received if either one works.
  const [saved, emailed] = await Promise.allSettled([saveLead(lead), emailLead(lead)]);
  if (saved.status === "rejected") console.error("Could not save lead", saved.reason);
  if (emailed.status === "rejected") console.error("Could not email lead", emailed.reason);
  const emailOk = emailed.status === "fulfilled" && emailed.value;
  if (saved.status === "rejected" && !emailOk) {
    return NextResponse.json({ error: "Could not save" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
