"use client";

import { ArrowRight, CircleCheck, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { Reveal } from "./Reveal";

type Status = "idle" | "sending" | "done" | "error";
type Errors = Partial<Record<"name" | "business" | "phone" | "email" | "consent", string>>;

const tasks = [
  "Taking and entering orders",
  "Billing and invoicing",
  "Chasing payments",
  "Answering and calling back enquiries",
  "Booking appointments",
  "Something else",
];

function validate(data: FormData): Errors {
  const errors: Errors = {};
  const phone = String(data.get("phone") ?? "").replace(/[\s-]/g, "");
  const email = String(data.get("email") ?? "").trim();
  if (!String(data.get("name") ?? "").trim()) errors.name = "Enter your name.";
  if (!String(data.get("business") ?? "").trim()) errors.business = "Enter your business name.";
  if (!/^\+?\d{10,14}$/.test(phone)) errors.phone = "Enter a phone number with 10 to 14 digits.";
  if (email && !/^\S+@\S+\.\S+$/.test(email)) errors.email = "Check the email address.";
  if (!data.get("consent")) errors.consent = "Tick the box so the agent is allowed to call you.";
  return errors;
}

export function LeadForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Errors>({});

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const found = validate(data);
    setErrors(found);
    if (Object.keys(found).length) {
      const first = Object.keys(found)[0];
      (form.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }
    setStatus("sending");
    try {
      const response = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(data)),
      });
      if (!response.ok) throw new Error();
      setStatus("done");
    } catch {
      setStatus("error");
    }
  }

  const describe = (key: keyof Errors) => (errors[key] ? `${key}-error` : undefined);
  const message = (key: keyof Errors) =>
    errors[key] && (
      <p id={`${key}-error`} role="alert" className="mt-1.5 text-sm text-danger">
        {errors[key]}
      </p>
    );

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative isolate overflow-hidden border-t border-line">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_60%_at_20%_0%,rgb(127_220_199/0.13),transparent),radial-gradient(ellipse_50%_50%_at_90%_100%,rgb(135_155_216/0.1),transparent)]"
      />
      <div className="shell grid gap-12 py-20 lg:grid-cols-2 lg:gap-20 lg:py-32">
        <Reveal from="left">
          
          <h2 id="contact-title" className="h2">
            Tell me where the time goes, and my agent will call you.
          </h2>
          <p className="lead mt-6 max-w-[30rem]">
            Fill in the form and my voice agent rings you with a few questions about your process.
            It&apos;s the same kind of agent I&apos;d build to handle your own enquiries.
          </p>
          <ul className="mt-10 flex flex-col gap-4 text-[0.9375rem]">
            {[
              "A short call, at a time that suits you",
              "A written summary of what could be automated",
              "No cost and no obligation",
            ].map((item) => (
              <li key={item} className="flex items-center gap-3">
                <CircleCheck size={18} className="shrink-0 text-mint" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal from="right" delay={0.1} className="panel spotlight p-6 sm:p-9">
          {status === "done" ? (
            <div aria-live="polite" className="grid min-h-[26rem] place-items-center text-center">
              <div>
                <CircleCheck size={44} className="mx-auto text-mint" aria-hidden="true" />
                <h3 className="mt-5 text-[length:var(--text-h3)] font-medium tracking-tight">Thank you. Your details are saved.</h3>
                <p className="mx-auto mt-3 max-w-sm text-mute">
                  The agent will call the number you gave between 9 am and 8 pm. You can reply to the call
                  at any time to stop further contact.
                </p>
              </div>
            </div>
          ) : (
            <form id="contact-form" onSubmit={onSubmit} noValidate aria-busy={status === "sending"} className="flex flex-col gap-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className="mb-1.5 block text-sm text-mute">Your name</label>
                  <input id="name" name="name" autoComplete="name" className="field" aria-invalid={!!errors.name} aria-describedby={describe("name")} />
                  {message("name")}
                </div>
                <div>
                  <label htmlFor="business" className="mb-1.5 block text-sm text-mute">Business name</label>
                  <input id="business" name="business" autoComplete="organization" className="field" aria-invalid={!!errors.business} aria-describedby={describe("business")} />
                  {message("business")}
                </div>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="phone" className="mb-1.5 block text-sm text-mute">Phone number</label>
                  <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+91 98765 43210" className="field" aria-invalid={!!errors.phone} aria-describedby={describe("phone")} />
                  {message("phone")}
                </div>
                <div>
                  <label htmlFor="email" className="mb-1.5 block text-sm text-mute">Email (optional)</label>
                  <input id="email" name="email" type="email" autoComplete="email" className="field" aria-invalid={!!errors.email} aria-describedby={describe("email")} />
                  {message("email")}
                </div>
              </div>
              <div>
                <label htmlFor="task" className="mb-1.5 block text-sm text-mute">Where does your team lose the most time?</label>
                <select id="task" name="task" className="field" defaultValue={tasks[0]}>
                  {tasks.map((task) => (
                    <option key={task} className="bg-panel">{task}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="notes" className="mb-1.5 block text-sm text-mute">Anything I should know (optional)</label>
                <textarea id="notes" name="notes" rows={3} className="field resize-y" />
              </div>
              <div>
                <label className="flex cursor-pointer items-start gap-3 text-sm text-mute">
                  <input type="checkbox" name="consent" className="mt-0.5 size-5 shrink-0 accent-[#7fdcc7]" aria-invalid={!!errors.consent} aria-describedby={describe("consent")} />
                  <span>I agree to receive a call from an AI voice agent on this number about my enquiry.</span>
                </label>
                {message("consent")}
              </div>
              <button type="submit" disabled={status === "sending"} className="btn btn-primary mt-1 w-full">
                {status === "sending" ? (
                  <>
                    <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
                    Sending
                  </>
                ) : (
                  <>
                    Request my call-back
                    <ArrowRight size={16} aria-hidden="true" />
                  </>
                )}
              </button>
              {status === "error" && (
                <p role="alert" className="text-sm text-danger">
                  Your details were not saved. Check your connection and try again.
                </p>
              )}
            </form>
          )}
        </Reveal>
      </div>
    </section>
  );
}
