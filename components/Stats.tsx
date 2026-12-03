"use client";

import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

const stats = [
  { value: 60, suffix: "s", label: "Target time from enquiry to call-back" },
  { value: 24, suffix: "/7", label: "Hours the agents stay on the job" },
  { value: 3, suffix: "", label: "Full business processes you can watch run" },
  { value: 1, suffix: "", label: "Partner to build, run and maintain it" },
];

export function CountUp({ value, format }: { value: number; format?: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const reduce = useReducedMotion();
  const previous = useRef(0);

  useEffect(() => {
    const node = ref.current;
    if (!node || !inView) return;
    const show = (n: number) => {
      node.textContent = format ? format(n) : Math.round(n).toString();
    };
    if (reduce) {
      show(value);
      previous.current = value;
      return;
    }
    const controls = animate(previous.current, value, {
      duration: 1.1,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: show,
    });
    previous.current = value;
    return () => controls.stop();
  }, [value, inView, reduce, format]);

  return <span ref={ref}>{format ? format(0) : "0"}</span>;
}

export function Stats() {
  return (
    <section aria-label="At a glance" className="shell py-20 lg:py-28">
      <dl className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="flex flex-col border-t border-line-strong pt-5">
            <dt className="order-2 mt-3 max-w-[14rem] text-sm text-mute">{stat.label}</dt>
            <dd className="text-[length:var(--text-stat)] font-medium leading-none tracking-[-0.04em]">
              <CountUp value={stat.value} />
              <span className="text-[0.6em] text-mute">{stat.suffix}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
