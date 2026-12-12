"use client";

import { ArrowRight, LoaderCircle, PhoneCall, PhoneIncoming } from "lucide-react";
import { useState } from "react";
import { demoBudgets, demoServices } from "@/lib/sales-agent";

type Status = "idle" | "sending" | "done" | "error" | "offline";
type Field = "name" | "phone" | "email" | "business" | "consent";
type Errors = Partial<Record<Field, string>>;

const inboundNumber = "+1 949 492 7551";

// What actually happens after the form is sent, in order.
const flow = [
  ["Form", "Your details go to an n8n webhook."],
  ["HubSpot", "n8n creates the contact, or updates it if your email is already there."],
  ["Call", "Riya, the ElevenLabs agent, rings your phone within about 20 seconds."],
  ["Questions", "Your business, goal, current ads and budget, and when you want to start."],
  ["Booking", "If it fits, she books a 30-minute strategy call in Google Calendar and emails you the invite."],
  ["Notes", "After the call, the summary and a hot, warm or cold score are saved on your HubSpot contact."],
];

function validate(data: FormData): Errors {
  const errors: Errors = {};
  const phone = String(data.get("phone") ?? "").replace(/[\s-]/g, "");
  if (!String(data.get("name") ?? "").trim()) errors.name = "Enter your name.";
  if (!/^\+\d{10,14}$/.test(phone)) errors.phone = "Enter the number with country code, like +91 98765 43210.";
  if (!/^\S+@\S+\.\S+$/.test(String(data.get("email") ?? "").trim())) errors.email = "Enter your email for the invite.";
  if (!String(data.get("business") ?? "").trim()) errors.business = "Enter a business name. A made-up one is fine.";
  if (!data.get("consent")) errors.consent = "Tick the box so the agent is allowed to call you.";
  return errors;
}

export function VoiceDemo() {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Errors>({});
  const [calling, setCalling] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const found = validate(data);
    setErrors(found);
    if (Object.keys(found).length) {
      (form.elements.namedItem(Object.keys(found)[0]) as HTMLElement | null)?.focus();
      return;
    }
    setStatus("sending");
    try {
      const response = await fetch("/api/voice-demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(data)),
      });
      if (response.status === 503) return setStatus("offline");
      if (!response.ok) throw new Error();
      setCalling(String(data.get("phone")));
      setStatus("done");
    } catch {
      setStatus("error");
    }
  }

  const describe = (key: Field) => (errors[key] ? `vd-${key}-error` : undefined);
  const message = (key: Field) =>
    errors[key] && (
      <p id={`vd-${key}-error`} role="alert" className="mt-1.5 text-sm text-danger">
        {errors[key]}
      </p>
    );

  return (
    <section id="voice-demo" aria-labelledby="voice-demo-title" className="border-t border-line">
      <div className="shell grid gap-12 py-20 lg:grid-cols-[1fr_1.05fr] lg:gap-16 lg:py-28">
        <div>
          <p className="eyebrow">Live demo</p>
          <h2 id="voice-demo-title" className="h2 mt-3">
            Fill this in and my sales agent will call you.
          </h2>
          <p className="lead mt-5 max-w-[32rem]">
            Riya plays the front desk of a digital marketing agency. She qualifies the lead, books a strategy call and
            writes everything back to HubSpot. I built it with ElevenLabs, Twilio, n8n and HubSpot.
          </p>

          <ol className="mt-10 flex flex-col border-l border-line">
            {flow.map(([step, detail]) => (
              <li key={step} className="relative pb-5 pl-6 last:pb-0">
                <span aria-hidden="true" className="absolute -left-[5px] top-[0.45rem] size-[9px] rounded-full bg-mint" />
                <span className="font-display font-semibold">{step}.</span>{" "}
                <span className="text-mute">{detail}</span>
              </li>
            ))}
          </ol>

          <div className="mt-10 flex items-start gap-3 rounded-xl border border-line p-4 text-[0.9375rem]">
            <PhoneIncoming size={18} className="mt-0.5 shrink-0 text-iris" aria-hidden="true" />
            <p className="text-mute">
              Inbound works too: call <span className="text-fg">{inboundNumber}</span> and Riya answers. It&apos;s a US
              Twilio number, because Twilio only allows calls into India from international numbers. For an Indian
              client I&apos;d connect an Exotel number through SIP instead; the agent and the n8n flow stay the same.
            </p>
          </div>
        </div>

        <div className="panel p-6 sm:p-9">
          {status === "done" ? (
            <div aria-live="polite" className="grid min-h-[30rem] place-items-center text-center">
              <div>
                <PhoneCall size={40} className="mx-auto text-mint" aria-hidden="true" />
                <h3 className="mt-5 text-[length:var(--text-h3)] font-medium tracking-tight">Riya is calling {calling}.</h3>
                <p className="mx-auto mt-3 max-w-sm text-mute">
                  Pick up in the next 20 seconds or so. The call comes from a US number, {inboundNumber}.
                </p>
                <button type="button" onClick={() => setStatus("idle")} className="btn btn-ghost mt-8">
                  Send another
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate aria-busy={status === "sending"} className="flex flex-col gap-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="vd-name" className="mb-1.5 block text-sm text-mute">Your name</label>
                  <input id="vd-name" name="name" autoComplete="name" className="field" aria-invalid={!!errors.name} aria-describedby={describe("name")} />
                  {message("name")}
                </div>
                <div>
                  <label htmlFor="vd-phone" className="mb-1.5 block text-sm text-mute">Phone, with country code</label>
                  <input id="vd-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" defaultValue="+91 " className="field" aria-invalid={!!errors.phone} aria-describedby={describe("phone")} />
                  {message("phone")}
                </div>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="vd-email" className="mb-1.5 block text-sm text-mute">Email, for the meeting invite</label>
                  <input id="vd-email" name="email" type="email" autoComplete="email" className="field" aria-invalid={!!errors.email} aria-describedby={describe("email")} />
                  {message("email")}
                </div>
                <div>
                  <label htmlFor="vd-business" className="mb-1.5 block text-sm text-mute">Business name</label>
                  <input id="vd-business" name="business" autoComplete="organization" className="field" aria-invalid={!!errors.business} aria-describedby={describe("business")} />
                  {message("business")}
                </div>
              </div>
              <div>
                <label htmlFor="vd-website" className="mb-1.5 block text-sm text-mute">Website or Instagram (optional)</label>
                <input id="vd-website" name="website" className="field" />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="vd-service" className="mb-1.5 block text-sm text-mute">What do you need help with?</label>
                  <select id="vd-service" name="service" className="field" defaultValue={demoServices[0]}>
                    {demoServices.map((s) => (
                      <option key={s} className="bg-panel">{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="vd-budget" className="mb-1.5 block text-sm text-mute">Monthly marketing budget</label>
                  <select id="vd-budget" name="budget" className="field" defaultValue={demoBudgets[1]}>
                    {demoBudgets.map((b) => (
                      <option key={b} className="bg-panel">{b}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="flex cursor-pointer items-start gap-3 text-sm text-mute">
                  <input type="checkbox" name="consent" className="mt-0.5 size-5 shrink-0 accent-[#7fdcc7]" aria-invalid={!!errors.consent} aria-describedby={describe("consent")} />
                  <span>I agree to get one call from an AI voice agent on this number for this demo.</span>
                </label>
                {message("consent")}
              </div>
              <button type="submit" disabled={status === "sending"} className="btn btn-primary mt-1 w-full">
                {status === "sending" ? (
                  <>
                    <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
                    Starting the call
                  </>
                ) : (
                  <>
                    Call me now
                    <ArrowRight size={16} aria-hidden="true" />
                  </>
                )}
              </button>
              {status === "error" && (
                <p role="alert" className="text-sm text-danger">
                  The call didn&apos;t start. Try again in a minute, or message me and I&apos;ll run it for you.
                </p>
              )}
              {status === "offline" && (
                <p role="alert" className="text-sm text-amber">
                  The agent isn&apos;t switched on right now. Message me and I&apos;ll run a live call for you.
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
