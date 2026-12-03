"use client";

import { Play } from "lucide-react";
import { useMemo, useState } from "react";
import { Bubble, Timeline, useStepper, type DemoStep } from "./Timeline";

const businesses = ["Clinic", "Real estate", "Coaching centre", "Retail shop", "Manufacturing"];
const needs = ["More bookings", "Faster follow-up on enquiries", "Fewer missed calls", "Just exploring"];
const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// The sales person's sample calendar: busy slots per day.
const slots = ["10:30 am", "12:00 pm", "3:00 pm", "4:30 pm", "6:00 pm"];
const busy: Record<string, string[]> = {
  Monday: ["10:30 am", "3:00 pm"], Tuesday: ["10:30 am", "12:00 pm", "3:00 pm"], Wednesday: ["4:30 pm"],
  Thursday: ["10:30 am", "12:00 pm", "3:00 pm", "4:30 pm"], Friday: ["12:00 pm"], Saturday: ["10:30 am", "12:00 pm", "3:00 pm", "4:30 pm", "6:00 pm"],
};

type Form = { name: string; business: string; volume: number; need: string; decider: boolean; day: string };

// Clear, explainable rules, so the owner can see why a lead is hot or not.
function score(f: Form) {
  const reasons: [string, number][] = [];
  reasons.push(f.decider ? ["Speaks for the business", 30] : ["Needs to check with someone else", 5]);
  reasons.push(f.volume >= 50 ? [`${f.volume} enquiries a day (high volume)`, 30] : f.volume >= 15 ? [`${f.volume} enquiries a day`, 18] : [`${f.volume} enquiries a day (low volume)`, 6]);
  reasons.push(f.need === "Just exploring" ? ["Just exploring for now", 5] : [`Clear need: ${f.need.toLowerCase()}`, 25]);
  if (f.business !== "Manufacturing") reasons.push([`${f.business} is a good fit for call-backs`, 10]);
  const total = reasons.reduce((t, [, n]) => t + n, 0);
  return { total, reasons, label: total >= 70 ? "Hot" : total >= 45 ? "Warm" : "Cold" };
}

function nextSlot(day: string) {
  const order = [...days.slice(days.indexOf(day)), ...days.slice(0, days.indexOf(day))];
  for (const d of order) {
    const free = slots.find((s) => !busy[d].includes(s));
    if (free) return { day: d, time: free, moved: d !== day };
  }
  return null;
}

export function LeadsDemo() {
  const [form, setForm] = useState<Form>({ name: "Arjun", business: "Clinic", volume: 60, need: needs[0], decider: true, day: "Tuesday" });
  const [run, setRun] = useState<null | (Form & { seconds: number })>(null);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));

  const steps = useMemo<DemoStep[]>(() => {
    if (!run) return [];
    const s = score(run);
    const slot = s.label === "Cold" ? null : nextSlot(run.day);
    return [
      { title: "Enquiry captured", log: `Website form · ${run.name}, ${run.business.toLowerCase()} · "${run.need}"` },
      {
        title: "Call placed",
        log: `Dialled in ${run.seconds} seconds · call answered`,
        detail: (
          <div className="flex flex-col gap-1.5 rounded-xl border border-line-strong bg-white/[0.03] p-4 text-[0.8125rem]">
            <p className="text-mute">Agent: Hi {run.name}, thanks for your enquiry. Can I ask a few quick questions?</p>
            <p className="text-mute">Agent: Roughly how many enquiries or calls do you get in a day?</p>
            <p>{run.name}: About {run.volume}.</p>
            <p className="text-mute">Agent: And are you the person who decides on this?</p>
            <p>{run.name}: {run.decider ? "Yes, it's my business." : "My partner decides, I'm checking options."}</p>
          </div>
        ),
      },
      {
        title: "Lead scored",
        log: `${s.label} lead · ${s.total} / 100`,
        detail: (
          <ul className="flex flex-col gap-1 text-[0.8125rem]">
            {s.reasons.map(([why, n]) => <li key={why} className="flex justify-between gap-3"><span className="text-mute">{why}</span><span className="font-mono">+{n}</span></li>)}
          </ul>
        ),
      },
      slot
        ? {
            title: "Meeting booked",
            log: `Demo set for ${slot.day} ${slot.time}${slot.moved ? ` (${run.day} was full)` : ""} · calendar invite sent`,
            detail: <Bubble from="Your business (sent by the agent)">{`Hi ${run.name}, your demo is booked for ${slot.day} at ${slot.time}. You'll get a reminder an hour before. Reply here to change it.`}</Bubble>,
          }
        : { title: "Follow-up planned", log: "Not ready for a meeting yet · added to a 3-email nurture series · call again in 2 weeks" },
      {
        title: "CRM updated",
        log: `New contact · stage: ${slot ? "Demo booked" : "Nurture"} · owner: sales team`,
        detail: (
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-xl border border-line-strong bg-white/[0.03] p-4 text-[0.8125rem]">
            <dt className="text-dim">Name</dt><dd>{run.name}</dd>
            <dt className="text-dim">Business</dt><dd>{run.business}</dd>
            <dt className="text-dim">Score</dt><dd>{s.label} ({s.total})</dd>
            <dt className="text-dim">Next step</dt><dd>{slot ? `Demo ${slot.day} ${slot.time}` : "Nurture emails, call in 2 weeks"}</dd>
            <dt className="text-dim">Notes</dt><dd>Call summary and recording attached</dd>
          </dl>
        ),
      },
    ];
  }, [run]);

  const { done, running, start, reset } = useStepper(steps.length);

  const go = () => {
    setRun({ ...form, name: form.name.trim() || "Visitor", seconds: 20 + Math.floor(Math.random() * 36) });
    reset();
    requestAnimationFrame(() => start());
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
      <div className="flex flex-col gap-5">
        <div className="panel p-5 sm:p-6">
          <p className="font-medium">1. Send an enquiry, as a new customer would</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block text-sm text-mute">Your name
              <input value={form.name} onChange={(e) => set("name", e.target.value)} className="field mt-1.5" maxLength={40} />
            </label>
            <label className="block text-sm text-mute">Type of business
              <select value={form.business} onChange={(e) => set("business", e.target.value)} className="field mt-1.5">
                {businesses.map((b) => <option key={b} className="bg-panel">{b}</option>)}
              </select>
            </label>
            <label className="block text-sm text-mute">Enquiries a day: <span className="font-mono text-fg">{form.volume}</span>
              <input type="range" min={5} max={150} step={5} value={form.volume} onChange={(e) => set("volume", Number(e.target.value))} className="mt-3" style={{ "--fill": `${((form.volume - 5) / 145) * 100}%` } as React.CSSProperties} />
            </label>
            <label className="block text-sm text-mute">What do you need?
              <select value={form.need} onChange={(e) => set("need", e.target.value)} className="field mt-1.5">
                {needs.map((n) => <option key={n} className="bg-panel">{n}</option>)}
              </select>
            </label>
            <label className="block text-sm text-mute">Preferred day for a demo
              <select value={form.day} onChange={(e) => set("day", e.target.value)} className="field mt-1.5">
                {days.map((d) => <option key={d} className="bg-panel">{d}</option>)}
              </select>
            </label>
            <label className="flex items-center gap-2.5 self-end pb-3 text-sm text-mute">
              <input type="checkbox" checked={form.decider} onChange={(e) => set("decider", e.target.checked)} className="size-5 accent-[#7fdcc7]" />
              I make the decision
            </label>
          </div>
          <button type="button" onClick={go} disabled={running} className="btn btn-primary mt-5 w-full">
            <Play size={15} aria-hidden="true" />
            {running ? "Agent is working…" : "Send the enquiry"}
          </button>
        </div>

        <div className="panel p-5 sm:p-6">
          <p className="font-medium">The sales calendar this week</p>
          <div className="mt-3 grid grid-cols-6 gap-1.5 text-center text-[0.6875rem]">
            {days.map((d) => (
              <div key={d}>
                <p className="mb-1.5 text-dim">{d.slice(0, 3)}</p>
                {slots.map((s) => (
                  <p key={s} className={`mb-1 rounded-md px-0.5 py-1 ${busy[d].includes(s) ? "bg-white/[0.06] text-dim line-through" : "bg-mint/10 text-mint"}`}>{s.replace(" ", "")}</p>
                ))}
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-dim">Green slots are free. Pick Saturday, which is fully booked, to see the agent move to the next free day.</p>
        </div>
      </div>

      <div className="panel p-5 sm:p-7" aria-live="polite">
        <p className="font-medium">2. Watch the agent follow up</p>
        {run ? (
          <div className="mt-5"><Timeline steps={steps} done={done} /></div>
        ) : (
          <p className="mt-5 text-mute">Fill in the enquiry and press Send. Try changing the answers to see a hot, warm or cold lead.</p>
        )}
      </div>
    </div>
  );
}
