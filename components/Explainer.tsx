"use client";

import { Pause, Play, SkipBack, SkipForward } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { scenes, type Scene } from "@/lib/content";
import { guideScrollTo, useGuideAction } from "@/lib/guide-actions";
import { Reveal } from "./Reveal";

const SCENE_MS = 9000;
const ease = [0.22, 1, 0.36, 1] as const;

function Visual({ kind }: { kind: Scene["visual"] }) {
  const reduce = useReducedMotion();
  const loop = (delay = 0) =>
    reduce ? {} : { repeat: Infinity, repeatType: "reverse" as const, duration: 1.6, delay, ease: "easeInOut" as const };

  if (kind === "inbox") {
    const rows = ["Order · WhatsApp", "Payment overdue · 12 days", "New enquiry · website", "Vendor bill · PDF", "Order · phone call"];
    return (
      <ul className="flex w-full max-w-xs flex-col gap-2.5">
        {rows.map((row, i) => (
          <motion.li
            key={row}
            initial={reduce ? false : { opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.25 + i * 0.22, duration: 0.6, ease }}
            className="flex items-center gap-3 rounded-xl border border-line-strong bg-black/40 px-4 py-3 font-mono text-xs text-mute"
          >
            <span className="size-1.5 shrink-0 rounded-full bg-amber" />
            {row}
          </motion.li>
        ))}
      </ul>
    );
  }

  if (kind === "flow") {
    const nodes = ["Read", "Check", "Invoice", "Notify"];
    return (
      <ol className="flex w-full max-w-md items-center">
        {nodes.map((node, i) => (
          <li key={node} className="flex flex-1 items-center last:flex-none">
            <motion.span
              initial={reduce ? false : { opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 + i * 0.45, duration: 0.5, ease }}
              className="grid size-16 shrink-0 place-items-center rounded-2xl border border-mint/50 bg-mint/10 font-mono text-[0.6875rem] text-mint"
            >
              {node}
            </motion.span>
            {i < nodes.length - 1 && (
              <motion.span
                initial={reduce ? false : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 0.55 + i * 0.45, duration: 0.4, ease }}
                className="h-px flex-1 origin-left bg-mint/60"
              />
            )}
          </li>
        ))}
      </ol>
    );
  }

  if (kind === "clock") {
    return (
      <div className="relative grid size-52 place-items-center">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="absolute inset-0 rounded-full border border-mint/40"
            initial={{ opacity: 0.7, scale: 0.4 }}
            animate={reduce ? { opacity: 0.4, scale: 0.6 + i * 0.2 } : { opacity: 0, scale: 1.15 }}
            transition={reduce ? { duration: 0 } : { repeat: Infinity, duration: 2.7, delay: i * 0.9, ease: "easeOut" }}
          />
        ))}
        <span className="text-6xl font-medium tracking-[-0.05em]">
          38<span className="text-4xl text-mute">s</span>
        </span>
      </div>
    );
  }

  if (kind === "bars") {
    return (
      <div className="flex h-52 items-end gap-8">
        {[
          { h: 1, label: "People", color: "bg-amber" },
          { h: 0.16, label: "Agent", color: "bg-mint" },
        ].map((bar, i) => (
          <div key={bar.label} className="flex h-full flex-col items-center justify-end gap-3">
            <motion.span
              initial={reduce ? false : { scaleY: 0 }}
              animate={{ scaleY: bar.h }}
              transition={{ delay: 0.3 + i * 0.5, duration: 1, ease }}
              className={`block h-40 w-20 origin-bottom rounded-t-xl ${bar.color}`}
            />
            <span className="font-mono text-xs text-mute">{bar.label}</span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="relative grid size-52 place-items-center">
      <motion.span
        className="absolute inset-0 rounded-full border border-dashed border-mint/50"
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{ repeat: Infinity, duration: 18, ease: "linear" }}
      />
      <motion.span
        className="size-24 rounded-full bg-[radial-gradient(circle_at_35%_30%,#d6fff4,#7fdcc7_45%,#2b5f73)]"
        animate={reduce ? undefined : { scale: 1.08 }}
        transition={loop()}
      />
    </div>
  );
}

// Splits narration into short caption lines of about 7 to 9 words, breaking at punctuation.
function captionLines(text: string) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line: string[] = [];
  for (const word of words) {
    line.push(word);
    const ends = /[.,:;?!]$/.test(word);
    if ((ends && line.length >= 4) || line.length >= 9) {
      lines.push(line.join(" "));
      line = [];
    }
  }
  if (line.length) lines.push(line.join(" "));
  return lines;
}

// Picks the caption line for a point in the scene, weighting each line by its length,
// which tracks the pace of the voice-over closely enough for short lines.
function captionAt(lines: string[], progress: number) {
  const total = lines.reduce((n, l) => n + l.length + 6, 0);
  let acc = 0;
  for (const line of lines) {
    acc += line.length + 6;
    if (progress <= acc / total) return line;
  }
  return lines[lines.length - 1];
}

function SceneVideo({ src, vertical, caption }: { src: string; vertical: boolean; caption: string | null }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    const v = ref.current;
    if (!v || reduce) return;
    v.currentTime = 0;
    v.play().catch(() => {});
  }, [src, reduce]);
  return (
    <figure
      className={`relative w-full overflow-hidden rounded-2xl border border-line-strong bg-black ${
        vertical ? "mx-auto aspect-[9/16] max-h-[30rem] max-w-[16.875rem]" : "aspect-video"
      }`}
    >
      <video
        ref={ref}
        src={src}
        poster={src.replace(".mp4", ".jpg")}
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden="true"
        className="h-full w-full object-contain"
      />
      <figcaption
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center px-3 pb-3 sm:pb-4"
      >
        <AnimatePresence mode="wait">
          {caption && (
            <motion.span
              key={caption}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="caption max-w-[34rem] rounded-lg bg-black/72 px-3 py-1.5 text-center backdrop-blur-sm"
            >
              {caption}
            </motion.span>
          )}
        </AnimatePresence>
      </figcaption>
    </figure>
  );
}

export function Explainer() {
  // Narration plays once the MP3s exist (npm run voice:narration).
  const [hasAudio, setHasAudio] = useState(false);
  useEffect(() => {
    fetch("/audio/scene-1.mp3", { method: "HEAD" })
      .then((r) => setHasAudio(r.ok))
      .catch(() => setHasAudio(false));
  }, []);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const raf = useRef(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  const scene = scenes[index];

  useEffect(() => {
    if (!playing) return;

    const finish = () => {
      if (index === scenes.length - 1) {
        setPlaying(false);
        setProgress(1);
      } else {
        setProgress(0);
        setIndex(index + 1);
      }
    };

    // With narration, the voice-over sets the pace of each scene.
    const audio = audioRef.current;
    if (hasAudio && audio) {
      const src = `/audio/scene-${index + 1}.mp3`;
      if (!audio.src.endsWith(src)) audio.src = src;
      audio.play().catch(() => setPlaying(false));
      const follow = () => {
        if (audio.duration) setProgress(audio.currentTime / audio.duration);
        raf.current = requestAnimationFrame(follow);
      };
      raf.current = requestAnimationFrame(follow);
      audio.addEventListener("ended", finish);
      return () => {
        cancelAnimationFrame(raf.current);
        audio.removeEventListener("ended", finish);
        audio.pause();
      };
    }

    // Without narration, each scene runs on a timer.
    const startedAt = performance.now() - progress * SCENE_MS;
    const tick = (now: number) => {
      const p = (now - startedAt) / SCENE_MS;
      if (p >= 1) return finish();
      setProgress(p);
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
    // progress is read once when playback starts or the scene changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, index]);

  const go = (next: number) => {
    setProgress(0);
    setIndex(Math.min(Math.max(next, 0), scenes.length - 1));
  };

  // Voice guide: step to a scene with the recorded narration paused, so the guide can talk
  // over the silent video itself.
  useGuideAction("show_walkthrough_scene", async ({ scene: n }) => {
    const i = Math.min(Math.max(Math.round(Number(n) || 1) - 1, 0), scenes.length - 1);
    setPlaying(false);
    audioRef.current?.pause();
    go(i);
    // Let the new scene render first: the vertical scene makes the player taller.
    await new Promise((r) => setTimeout(r, 450));
    await guideScrollTo(document.getElementById("walkthrough-player"));
    const s = scenes[i];
    return `Now showing scene ${i + 1} of ${scenes.length}, "${s.kicker}", with the recorded voice paused. Headline: ${s.headline} What it says: ${s.narration}${
      i < scenes.length - 1 ? "" : " This is the last scene."
    }`;
  });

  const toggle = () => {
    if (!playing && index === scenes.length - 1 && progress >= 1) go(0);
    setPlaying((p) => !p);
  };

  return (
    <section id="walkthrough" aria-labelledby="walkthrough-title" className="relative border-y border-line bg-panel/50">
      <div className="shell py-20 lg:py-32">
        <Reveal className="max-w-3xl">
          
          <h2 id="walkthrough-title" className="h2">
            The idea in about a minute, narrated.
          </h2>
        </Reveal>

        <Reveal id="walkthrough-player" from="scale" delay={0.1} className="panel spotlight mt-12 overflow-hidden">
          <div className="relative grid min-h-[30rem] items-center gap-10 p-6 sm:p-10 lg:grid-cols-2 lg:p-14">
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_80%_40%,rgb(127_220_199/0.07),transparent)]"
            />
            <AnimatePresence mode="wait">
              <motion.div
                key={`text-${index}`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.45, ease }}
                className="relative"
              >
                <p className="text-sm font-medium text-mint">
                  {scene.kicker} <span className="text-dim">· {index + 1} of {scenes.length}</span>
                </p>
                <h3 className="mt-4 text-[clamp(1.625rem,3.4vw,2.5rem)] font-semibold leading-[1.08] tracking-[-0.03em]">
                  {scene.headline}
                </h3>
                <p className="mt-5 max-w-[32rem] text-mute">{scene.narration}</p>
              </motion.div>
            </AnimatePresence>

            <AnimatePresence mode="wait">
              <motion.div
                key={`visual-${index}`}
                aria-hidden="true"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="relative grid min-h-56 place-items-center"
              >
                <SceneVideo
                  src={scene.video}
                  vertical={scene.vertical}
                  caption={playing && hasAudio ? captionAt(captionLines(scene.narration), progress) : null}
                />
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="flex flex-wrap items-center gap-4 border-t border-line bg-black/30 px-5 py-4 sm:px-8">
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous scene" className="btn btn-ghost size-11 !p-0">
                <SkipBack size={16} aria-hidden="true" />
              </button>
              <button type="button" onClick={toggle} aria-label={playing ? "Pause walkthrough" : "Play walkthrough"} className="btn btn-primary size-11 !p-0">
                {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
              </button>
              <button type="button" onClick={() => go(index + 1)} disabled={index === scenes.length - 1} aria-label="Next scene" className="btn btn-ghost size-11 !p-0">
                <SkipForward size={16} aria-hidden="true" />
              </button>
            </div>

            <ol className="flex min-w-40 flex-1 items-center gap-1.5" aria-label="Scenes">
              {scenes.map((s, i) => (
                <li key={s.kicker} className="flex-1">
                  <button
                    type="button"
                    onClick={() => go(i)}
                    aria-label={`Scene ${i + 1}: ${s.kicker}`}
                    aria-current={i === index ? "step" : undefined}
                    className="flex h-11 w-full items-center"
                  >
                    <span className="block h-1 w-full overflow-hidden rounded-full bg-white/15">
                      <span
                        className="block h-full origin-left rounded-full bg-mint"
                        style={{ transform: `scaleX(${i < index ? 1 : i === index ? progress : 0})` }}
                      />
                    </span>
                  </button>
                </li>
              ))}
            </ol>

            <p className="text-xs text-dim">
              {hasAudio ? "Narrated, with captions · " : ""}
              Scenes generated with Google Veo · {index + 1} / {scenes.length}
            </p>
            {hasAudio && <audio ref={audioRef} preload="none" className="hidden" />}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
