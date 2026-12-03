"use client";

import { ArrowRight, Check, FileText, PhoneCall, Wallet } from "lucide-react";
import Link from "next/link";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { agents } from "@/lib/content";
import { guideHighlight, guideScrollTo, isPhone, useGuideAction } from "@/lib/guide-actions";
import { Reveal } from "./Reveal";

const icons = { orders: FileText, collections: Wallet, leads: PhoneCall } as const;
// Each step completes quickly; the finished run then holds so it can be read before restarting.
const STEP_MS = 850;
const HOLD_MS = 2600;

export function Agents() {
  const [activeId, setActiveId] = useState(agents[0].id);
  const [step, setStep] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);
  const inView = useInView(panelRef, { margin: "-120px" });
  const reduce = useReducedMotion();
  const agent = agents.find((a) => a.id === activeId) ?? agents[0];

  useEffect(() => {
    if (!inView || reduce) return;
    const finished = step >= agent.steps.length;
    const timer = setTimeout(
      () => setStep((s) => (s >= agent.steps.length ? 0 : s + 1)),
      finished ? HOLD_MS : step === 0 ? 450 : STEP_MS,
    );
    return () => clearTimeout(timer);
  }, [inView, reduce, agent, step]);

  const select = (id: string) => {
    setActiveId(id);
    setStep(0);
  };

  // Voice guide: open an agent card and replay its run from the first step.
  useGuideAction("show_agent", async ({ agent: wanted }) => {
    const next = agents.find((a) => a.id === wanted) ?? agents[0];
    const grid = document.getElementById("agents-demo");
    if (isPhone()) {
      await guideScrollTo(document.getElementById(`tab-${next.id}`));
      select(next.id);
      guideHighlight(document.getElementById(`tab-${next.id}`), 1800);
      await new Promise((r) => setTimeout(r, 900));
      await guideScrollTo(panelRef.current);
      // The card is taller than a phone screen: once the run has ticked through, show its result.
      window.setTimeout(() => void guideScrollTo(document.getElementById("agent-result")), next.steps.length * STEP_MS + 900);
    } else {
      await guideScrollTo(grid);
      select(next.id);
      guideHighlight(document.getElementById(`tab-${next.id}`));
    }
    return [
      `Now showing the ${next.name} agent (${next.kicker}). Its run is replaying step by step on screen, about one step a second:`,
      ...next.steps.map((s, i) => `${i + 1}. ${s.title}: ${s.log}`),
      `Takes over: ${next.replaces}`,
      `Result: ${next.outcome}`,
    ].join("\n");
  });

  // With reduced motion, show the finished run instead of looping.
  const current = reduce ? agent.steps.length : step;

  return (
    <section id="agents" aria-labelledby="agents-title" className="shell py-20 lg:py-32">
      <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end">
        <Reveal from="left">
          
          <h2 id="agents-title" className="h2">
            Three agents for the jobs that eat a team's day.
          </h2>
        </Reveal>
        <Reveal from="right" delay={0.1}>
          <p className="lead lg:max-w-[30rem] lg:justify-self-end">
            Each one finishes the whole job, from the first message to the last follow-up. Pick one and
            watch a run. The data is sample data; the flow is the one I would set up for you.
          </p>
        </Reveal>
      </div>

      <div id="agents-demo" className="mt-12 grid gap-4 lg:grid-cols-[22rem_1fr]">
        <div role="tablist" aria-label="Agents" className="flex flex-col gap-3">
          {agents.map((item) => {
            const Icon = icons[item.id as keyof typeof icons];
            const selected = item.id === activeId;
            return (
              <div key={item.id} className="relative">
              <button
                role="tab"
                id={`tab-${item.id}`}
                aria-selected={selected}
                aria-controls="agent-panel"
                onClick={() => select(item.id)}
                className={`spotlight relative w-full overflow-hidden rounded-2xl border p-5 pb-14 text-left transition-colors duration-200 ${
                  selected
                    ? "border-mint/40 bg-mint/[0.06]"
                    : "border-line bg-panel/60 hover:border-line-strong"
                }`}
              >
                <span className="flex items-center gap-3">
                  <span
                    className={`grid size-10 place-items-center rounded-xl border ${
                      selected ? "border-mint/40 text-mint" : "border-line-strong text-mute"
                    }`}
                  >
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-[0.8125rem] font-medium text-mute">
                      {item.kicker}
                    </span>
                    <span className="block text-lg font-medium tracking-tight">{item.name}</span>
                  </span>
                </span>
                <span className="mt-3 block text-sm text-mute">{item.summary}</span>
              </button>
              <Link
                href={`/agents/${item.id}`}
                className="absolute bottom-4 left-5 inline-flex items-center gap-1.5 text-sm font-medium text-mint hover:underline"
              >
                Try it yourself
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
              </div>
            );
          })}
        </div>

        <div
          ref={panelRef}
          id="agent-panel"
          role="tabpanel"
          aria-labelledby={`tab-${agent.id}`}
          className="panel spotlight relative overflow-hidden p-5 sm:p-8"
        >
          <div
            aria-hidden="true"
            className="absolute -right-24 -top-24 size-72 rounded-full bg-[radial-gradient(circle,rgb(127_220_199/0.1),transparent_70%)]"
          />
          <div className="relative flex flex-wrap items-center justify-between gap-3 border-b border-line pb-5">
            <p className="flex items-center gap-2.5 text-[0.8125rem] font-medium text-mute">
              <span className="size-1.5 animate-pulse-soft rounded-full bg-mint" aria-hidden="true" />
              Simulated run · sample data
            </p>
            <p className="font-mono text-xs text-dim">
              step {Math.min(current + 1, agent.steps.length)} of {agent.steps.length}
            </p>
          </div>

          <AnimatePresence mode="wait">
            <motion.ol
              key={agent.id}
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="relative mt-6"
            >
              {agent.steps.map((s, i) => {
                const done = i < current;
                const active = i === current;
                return (
                  <li key={s.title} className="relative flex gap-4 pb-6 last:pb-0">
                    {i < agent.steps.length - 1 && (
                      <span aria-hidden="true" className="absolute left-[0.6875rem] top-7 h-[calc(100%-1.5rem)] w-px bg-line-strong">
                        <span
                          className="block h-full w-full origin-top bg-mint transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
                          style={{ transform: `scaleY(${done ? 1 : 0})`, transitionDuration: current === 0 ? "200ms" : undefined }}
                        />
                      </span>
                    )}
                    <span
                      className={`relative z-10 mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border transition-colors duration-200 ${
                        done
                          ? "border-mint bg-mint text-ink"
                          : active
                            ? "border-mint text-mint"
                            : "border-line-strong text-dim"
                      }`}
                    >
                      {done ? (
                        <motion.span
                          initial={reduce ? false : { scale: 0.3, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ type: "spring", stiffness: 600, damping: 22 }}
                          className="grid place-items-center"
                        >
                          <Check size={13} strokeWidth={3} aria-hidden="true" />
                        </motion.span>
                      ) : (
                        <span className={`size-1.5 rounded-full bg-current ${active ? "animate-pulse-soft" : ""}`} />
                      )}
                    </span>
                    <span
                      className={`min-w-0 transition-opacity duration-200 ${done || active ? "opacity-100" : "opacity-45"}`}
                    >
                      <span className="block font-medium tracking-tight">{s.title}</span>
                      <span className="mt-1 block break-words font-mono text-[0.8125rem] leading-relaxed text-mute">
                        {s.log}
                      </span>
                    </span>
                  </li>
                );
              })}
            </motion.ol>
          </AnimatePresence>

          <dl id="agent-result" className="relative mt-8 grid gap-4 border-t border-line pt-6 sm:grid-cols-2">
            <div>
              <dt className="text-[0.8125rem] font-medium text-amber">Takes over</dt>
              <dd className="mt-1.5 text-[0.9375rem]">{agent.replaces}</dd>
            </div>
            <div>
              <dt className="text-[0.8125rem] font-medium text-mint">Result</dt>
              <dd className="mt-1.5 text-[0.9375rem]">{agent.outcome}</dd>
            </div>
          </dl>
          <Link href={`/agents/${agent.id}`} className="btn btn-primary relative mt-6">
            Try this agent yourself, with sample data
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
