"use client";

import { useCallback, useId, useState } from "react";
import { guideHighlight, guideScrollTo, isPhone, useGuideAction } from "@/lib/guide-actions";
import { Reveal } from "./Reveal";
import { CountUp } from "./Stats";

const WORKING_DAYS = 26;

type SliderProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (n: number) => void;
};

function Slider({ label, value, min, max, step, display, onChange }: SliderProps) {
  const id = useId();
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-[0.9375rem] text-mute">
          {label}
        </label>
        <output htmlFor={id} className="font-mono text-[0.9375rem] text-fg">
          {display}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ "--fill": `${fill}%` } as React.CSSProperties}
        className="mt-2"
      />
    </div>
  );
}

const rupees = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

export function Calculator() {
  const [tasks, setTasks] = useState(80);
  const [minutes, setMinutes] = useState(6);
  const [hourly, setHourly] = useState(150);
  const [perTask, setPerTask] = useState(5);

  const hours = (tasks * minutes * WORKING_DAYS) / 60;
  const humanCost = hours * hourly;
  const agentCost = tasks * WORKING_DAYS * perTask;
  const saving = Math.max(humanCost - agentCost, 0);
  const max = Math.max(humanCost, agentCost, 1);

  const money = useCallback((n: number) => `₹${rupees.format(Math.round(n))}`, []);
  const whole = useCallback((n: number) => rupees.format(Math.round(n)), []);

  // Voice guide: glide each slider to an example value, one after another, then report the result.
  useGuideAction("set_calculator", async (args) => {
    const fields = [
      { key: "tasks_per_day", set: setTasks, from: tasks, min: 10, max: 500, step: 10 },
      { key: "minutes_per_task", set: setMinutes, from: minutes, min: 1, max: 30, step: 1 },
      { key: "staff_cost_per_hour", set: setHourly, from: hourly, min: 60, max: 600, step: 10 },
      { key: "agent_cost_per_task", set: setPerTask, from: perTask, min: 1, max: 25, step: 1 },
    ];
    const final = fields.map((f) => {
      const raw = Number(args[f.key]);
      if (!Number.isFinite(raw)) return f.from;
      return Math.min(f.max, Math.max(f.min, Math.round(raw / f.step) * f.step));
    });

    const phone = isPhone();
    await guideScrollTo(document.getElementById(phone ? "savings-sliders" : "savings-tool"));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    for (const [i, f] of fields.entries()) {
      const to = final[i];
      if (to === f.from) continue;
      if (reduce) {
        f.set(to);
        continue;
      }
      await new Promise<void>((done) => {
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min((now - start) / 700, 1);
          const eased = 1 - Math.pow(1 - t, 3);
          f.set(Math.round((f.from + (to - f.from) * eased) / f.step) * f.step);
          if (t < 1) requestAnimationFrame(tick);
          else done();
        };
        requestAnimationFrame(tick);
      });
      await new Promise((r) => setTimeout(r, 250));
    }
    if (phone) await guideScrollTo(document.getElementById("savings-results"));
    guideHighlight(document.getElementById("savings-results"));

    const [t, m, h, p] = final;
    const hrs = (t * m * WORKING_DAYS) / 60;
    const people = hrs * h;
    const agent = t * WORKING_DAYS * p;
    return [
      `The sliders now show: ${t} tasks a day, ${m} minutes each, staff cost ₹${h} an hour, agent cost ₹${p} per task.`,
      `Done by people: ${money(people)} a month. Done by an agent: ${money(agent)} a month.`,
      `Estimated difference: ${money(Math.max(people - agent, 0))} a month, and about ${whole(hrs)} staff hours freed.`,
      `Based on ${WORKING_DAYS} working days. It excludes setup and Sai Kiran's monthly fee.`,
    ].join("\n");
  });

  return (
    <section id="savings" aria-labelledby="savings-title" className="shell py-20 lg:py-32">
      <div id="savings-tool" className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div>
          <Reveal from="left">
            
            <h2 id="savings-title" className="h2">
              What does one routine task cost you each month?
            </h2>
            <p className="lead mt-6">
              Move the sliders to match your business. The result is simple arithmetic on your own
              numbers, not a promise.
            </p>
          </Reveal>

          <Reveal id="savings-sliders" from="left" delay={0.1} className="mt-10 flex flex-col gap-7">
            <Slider label="Tasks handled per day" value={tasks} min={10} max={500} step={10} display={`${tasks}`} onChange={setTasks} />
            <Slider label="Minutes a person spends on each" value={minutes} min={1} max={30} step={1} display={`${minutes} min`} onChange={setMinutes} />
            <Slider label="Staff cost per hour" value={hourly} min={60} max={600} step={10} display={`₹${hourly}`} onChange={setHourly} />
            <Slider label="Agent running cost per task" value={perTask} min={1} max={25} step={1} display={`₹${perTask}`} onChange={setPerTask} />
          </Reveal>
        </div>

        <Reveal id="savings-results" from="right" className="panel spotlight flex flex-col justify-between gap-10 p-6 sm:p-10">
          <div aria-live="polite">
            <p className="eyebrow">Estimated difference per month</p>
            <p className="mt-4 text-[length:var(--text-display)] font-medium leading-none tracking-[-0.045em]">
              <CountUp value={saving} format={money} />
            </p>
            <p className="mt-4 text-mute">
              and about{" "}
              <span className="text-fg">
                <CountUp value={hours} format={whole} /> staff hours
              </span>{" "}
              freed for other work.
            </p>
          </div>

          <div className="flex flex-col gap-6">
            {[
              { label: "Done by people", value: humanCost, color: "bg-amber", text: "text-amber" },
              { label: "Done by an agent", value: agentCost, color: "bg-mint", text: "text-mint" },
            ].map((bar) => (
              <div key={bar.label}>
                <div className="flex items-baseline justify-between text-[0.9375rem]">
                  <span className="text-mute">{bar.label}</span>
                  <span className={`font-mono ${bar.text}`}>{money(bar.value)}</span>
                </div>
                <div className="mt-2.5 h-3 overflow-hidden rounded-full bg-white/[0.07]">
                  <div
                    className={`h-full origin-left rounded-full ${bar.color} transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]`}
                    style={{ transform: `scaleX(${Math.max(bar.value / max, 0.01)})` }}
                  />
                </div>
              </div>
            ))}
            <p className="text-sm text-dim">
              Based on {WORKING_DAYS} working days a month. Excludes one-time setup and my monthly
              service fee, which depend on the process.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
