"use client";

import { ArrowRight, Check, Play } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import { ticker } from "@/lib/content";
import { resume } from "@/lib/resume";
import { media, site } from "@/lib/site";
import { Orb } from "./Orb";

const line1 = ["I", "build", "AI", "agents", "for", "the", "work"];
const line2 = ["your", "team", "repeats", "every", "day."];

function Words({ words, start }: { words: string[]; start: number }) {
  const reduce = useReducedMotion();
  return (
    <span className="block">
      {words.map((word, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-bottom">
          <motion.span
            className="inline-block"
            initial={reduce ? false : { y: "110%" }}
            animate={{ y: 0 }}
            transition={{ duration: 0.9, delay: start + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
          >
            {word}
            {i < words.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

// A small live feed of agent work, one new job every few seconds, cycling through sample runs.
function HeroFeed() {
  const reduce = useReducedMotion();
  const [count, setCount] = useState(3);
  const [done, setDone] = useState(true);
  useEffect(() => {
    if (reduce) return;
    let finish: ReturnType<typeof setTimeout>;
    const id = setInterval(() => {
      setCount((c) => c + 1);
      setDone(false);
      finish = setTimeout(() => setDone(true), 1300);
    }, 3200);
    return () => {
      clearInterval(id);
      clearTimeout(finish);
    };
  }, [reduce]);

  const items = [0, 1, 2].map((offset) => {
    const n = count - offset;
    const [task, result] = ticker[((n % ticker.length) + ticker.length) % ticker.length].split(" → ");
    return { n, task, result, working: offset === 0 && !done };
  });

  return (
    <div className="w-[min(100%,21rem)]" aria-hidden="true">
      <p className="mb-2 flex items-center gap-2 pl-1 text-xs font-medium text-mute">
        <span className="size-1.5 animate-pulse-soft rounded-full bg-mint" />
        Agents working now · sample data
      </p>
      <ul className="flex flex-col gap-2">
        <AnimatePresence initial={false} mode="popLayout">
          {items.map((item, i) => (
            <motion.li
              key={item.n}
              layout
              initial={{ opacity: 0, y: -18, scale: 0.96 }}
              animate={{ opacity: 1 - i * 0.28, y: 0, scale: 1 - i * 0.025 }}
              exit={{ opacity: 0, y: 14, scale: 0.94 }}
              transition={{ type: "spring", stiffness: 260, damping: 28 }}
              className="flex items-start gap-3 rounded-xl border border-line-strong bg-panel/85 px-3.5 py-3 backdrop-blur-md"
            >
              <span className="relative mt-0.5 grid size-5 shrink-0 place-items-center">
                <AnimatePresence mode="wait" initial={false}>
                  {item.working ? (
                    <motion.span
                      key="spin"
                      className="size-4 rounded-full border-2 border-mint/25 border-t-mint"
                      animate={{ rotate: 360 }}
                      exit={{ opacity: 0, scale: 0.5 }}
                      transition={{ rotate: { repeat: Infinity, duration: 0.8, ease: "linear" } }}
                    />
                  ) : (
                    <motion.span
                      key="ok"
                      initial={{ scale: 0.4, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: "spring", stiffness: 420, damping: 18 }}
                      className="grid size-5 place-items-center rounded-full bg-mint text-ink"
                    >
                      <Check size={12} strokeWidth={3} />
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>
              <span className="min-w-0 text-[0.8125rem] leading-snug">
                <span className="block truncate text-fg first-letter:uppercase">{item.task}</span>
                <span className="block truncate text-mute">{item.working ? "working on it…" : item.result}</span>
              </span>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}

export function Hero() {
  const section = useRef<HTMLElement>(null);
  // Pointer parallax: the orb drifts toward the cursor, the feed drifts the other way.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 60, damping: 18 });
  const sy = useSpring(py, { stiffness: 60, damping: 18 });
  const orbX = useTransform(sx, (v) => v * 22);
  const orbY = useTransform(sy, (v) => v * 22);
  const feedX = useTransform(sx, (v) => v * -12);
  const feedY = useTransform(sy, (v) => v * -12);
  // Scroll: the hero eases back as you scroll into the page.
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end start"] });
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -70]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0.15]);
  const orbScale = useTransform(scrollYProgress, [0, 1], [1, 0.86]);

  const reduce = useReducedMotion();
  const fade = (delay: number) => ({
    initial: reduce ? false : ({ opacity: 0, y: 18 } as const),
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] as const },
  });

  return (
    <section
      ref={section}
      id="top"
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden pt-16"
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        px.set((e.clientX - r.left) / r.width - 0.5);
        py.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerLeave={() => {
        px.set(0);
        py.set(0);
      }}
    >
      <div id="top-sentinel" className="absolute top-0 h-4 w-full" />

      {/* Backdrop: grid lines fading into an aurora glow */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        {media.heroVideo && (
          <video
            className="absolute inset-0 h-full w-full object-cover opacity-40 mix-blend-screen"
            src={media.heroVideo}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
          />
        )}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgb(255_255_255/0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.045)_1px,transparent_1px)] bg-[size:72px_72px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_30%,black,transparent)]" />
        <div className="absolute left-1/2 top-[38%] size-[46rem] max-w-[140vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(127_220_199/0.16),rgb(135_155_216/0.08)_45%,transparent_70%)] blur-2xl lg:left-[72%]" />
      </div>

      <div className="shell grid items-center gap-6 pb-16 pt-14 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-[1.08fr_0.92fr] lg:pb-24 lg:pt-10">
        <motion.div className="relative z-10" style={reduce ? undefined : { y: copyY, opacity: copyOpacity }}>
          <motion.a
            {...fade(0)}
            href="#builder"
            className="pill group inline-flex min-h-11 items-center gap-2.5 rounded-full border border-line-strong bg-white/[0.03] py-1.5 pl-1.5 pr-4 text-[0.8125rem] text-mute transition-colors duration-200 hover:border-mint/40 hover:text-fg"
          >
            <span className="flex items-center gap-1.5 rounded-full bg-mint/15 px-2.5 py-1 text-[0.75rem] font-medium text-mint">
              <span className="size-1.5 rounded-full bg-mint" />
              Open to work
            </span>
            {site.title}. AI full stack developer, Hyderabad
            <ArrowRight size={14} aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5" />
          </motion.a>

          <h1
            id="hero-title"
            className="mt-7 text-[length:var(--text-display)] font-semibold leading-[1.02] tracking-[-0.035em]"
          >
            <Words words={line1} start={0.1} />
            <Words words={line2} start={0.5} />
          </h1>

          <motion.p {...fade(0.95)} className="lead mt-7 max-w-[34rem]">
            Hi, I&apos;m {resume.shortName}. My agents take orders, raise invoices, chase payments and
            call back new leads. I build each one around how your business already works, then keep it
            running. Everything here is my own work, including the voice agent you can talk to.
          </motion.p>

          <motion.div {...fade(1.1)} className="mt-9 flex flex-wrap gap-3">
            <a href="#contact" className="btn btn-primary">
              Have my agent call you
              <ArrowRight size={16} aria-hidden="true" />
            </a>
            <a href="#walkthrough" className="btn btn-ghost">
              <Play size={14} aria-hidden="true" />
              Watch the walkthrough
            </a>
          </motion.div>
        </motion.div>

        <motion.div
          initial={reduce ? false : { opacity: 0, scale: 0.86 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto aspect-square w-full max-w-[34rem] lg:max-w-none"
        >
          <motion.div className="absolute inset-0" style={reduce ? undefined : { x: orbX, y: orbY, scale: orbScale }}>
            <Orb className="absolute inset-0" />
          </motion.div>
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 1.3, ease: [0.22, 1, 0.36, 1] }}
            className="absolute bottom-[4%] left-0 sm:left-[2%] lg:-left-[6%]"
          >
            <motion.div style={reduce ? undefined : { x: feedX, y: feedY }}>
              <HeroFeed />
            </motion.div>
          </motion.div>
        </motion.div>
      </div>

      {/* Activity ticker */}
      <div className="relative border-y border-line bg-panel/60">
        <p className="sr-only">Examples of work the demo agents complete, shown on sample data.</p>
        <div
          aria-hidden="true"
          className="flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]"
        >
          <ul className="flex shrink-0 animate-marquee items-center gap-10 py-4 pr-10 text-[0.875rem] text-mute">
            {[...ticker, ...ticker].map((item, i) => (
              <li key={i} className="flex shrink-0 items-center gap-3 whitespace-nowrap">
                <span className="size-1.5 rounded-full bg-mint/80" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
