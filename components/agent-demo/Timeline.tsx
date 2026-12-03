"use client";

import { Check } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

export type DemoStep = { title: string; log: string; detail?: ReactNode };

const STEP_MS = 1100;

// Reveals a run one step at a time. `done` counts finished steps; -1 means not started.
export function useStepper(total: number) {
  const [done, setDone] = useState(-1);
  const reduce = useReducedMotion();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (done < 0 || done >= total) return;
    timer.current = setTimeout(() => setDone((d) => d + 1), done === 0 ? 500 : reduce ? 150 : STEP_MS);
    return () => clearTimeout(timer.current);
  }, [done, total, reduce]);

  const start = useCallback(() => setDone(0), []);
  const reset = useCallback(() => setDone(-1), []);
  return { done, running: done >= 0 && done < total, finished: done >= total, start, reset };
}

export function Timeline({ steps, done }: { steps: DemoStep[]; done: number }) {
  const reduce = useReducedMotion();
  return (
    <ol className="relative">
      {steps.map((s, i) => {
        const complete = i < done;
        const active = i === done;
        return (
          <li key={s.title} className="relative flex gap-4 pb-6 last:pb-0">
            {i < steps.length - 1 && (
              <span aria-hidden="true" className="absolute left-[0.6875rem] top-7 h-[calc(100%-1.5rem)] w-px bg-line-strong">
                <span
                  className="block h-full w-full origin-top bg-mint transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{ transform: `scaleY(${complete ? 1 : 0})` }}
                />
              </span>
            )}
            <span
              className={`relative z-10 mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border transition-colors duration-200 ${
                complete ? "border-mint bg-mint text-ink" : active ? "border-mint text-mint" : "border-line-strong text-dim"
              }`}
            >
              {complete ? (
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
            <div className={`min-w-0 flex-1 transition-opacity duration-200 ${complete || active ? "opacity-100" : "opacity-40"}`}>
              <p className="font-medium tracking-tight">{s.title}</p>
              <p className="mt-1 break-words font-mono text-[0.8125rem] leading-relaxed text-mute">
                {complete ? s.log : active ? "Working…" : "Waiting"}
              </p>
              <AnimatePresence>
                {complete && s.detail && (
                  <motion.div
                    initial={reduce ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="mt-3"
                  >
                    {s.detail}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

// A WhatsApp-style message bubble for the "customer notified" steps.
export function Bubble({ from, children, side = "out" }: { from: string; children: ReactNode; side?: "in" | "out" }) {
  return (
    <div className={`max-w-[26rem] rounded-2xl px-3.5 py-2.5 text-[0.875rem] leading-snug ${side === "out" ? "bg-[#1f5c4a] text-[#e8fff6]" : "bg-white/[0.08] text-fg"}`}>
      <p className="mb-1 text-[0.6875rem] font-medium opacity-70">{from}</p>
      <div className="whitespace-pre-line">{children}</div>
    </div>
  );
}

export const inr = (n: number) => `₹${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(Math.round(n))}`;
