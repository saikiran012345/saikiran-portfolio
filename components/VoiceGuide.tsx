"use client";

import { ConversationProvider, useConversation } from "@elevenlabs/react";
import { LoaderCircle, Mic, MicOff, PhoneOff, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { guideSections } from "@/lib/guide-sections";

type Line = { id: number; who: "guide" | "you"; text: string };
type Problem = "mic" | "setup" | "failed" | null;

const problems: Record<Exclude<Problem, null>, string> = {
  mic: "The microphone is blocked. Allow microphone access for this site in your browser, then try again.",
  setup: "The voice guide is not connected yet. Add the ElevenLabs key and run the agent setup script.",
  failed: "The guide could not connect. Check your internet connection and try again.",
};

function GuideOrb({ active, size = "size-10" }: { active: boolean; size?: string }) {
  const reduce = useReducedMotion();
  return (
    <span className={`relative grid shrink-0 place-items-center ${size}`} aria-hidden="true">
      {active && !reduce && (
        <motion.span
          className="absolute inset-0 rounded-full bg-mint/40"
          animate={{ scale: [1, 1.5], opacity: [0.6, 0] }}
          transition={{ repeat: Infinity, duration: 1.2, ease: "easeOut" }}
        />
      )}
      <span className="relative size-full rounded-full bg-[radial-gradient(circle_at_35%_30%,#dcfff6,#7fdcc7_42%,#5f74c9_100%)] shadow-[0_0_24px_-2px_rgb(127_220_199/0.7)]" />
    </span>
  );
}

function Panel({ onClose }: { onClose: () => void }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [problem, setProblem] = useState<Problem>(null);
  const [requesting, setRequesting] = useState(false);
  const [compact, setCompact] = useState(false);
  const nextId = useRef(0);
  const logRef = useRef<HTMLDivElement>(null);

  // The conversation id is sent to our server when the call ends, and the server
  // emails Sai Kiran the transcript fetched from ElevenLabs (see app/api/guide-report).
  const conversationId = useRef<string | null>(null);
  const reported = useRef<Set<string>>(new Set());
  const details = useRef<Record<string, string>>({});

  const report = () => {
    const id = conversationId.current;
    if (!id || reported.current.has(id)) return;
    reported.current.add(id);
    const body = JSON.stringify({ conversationId: id, details: details.current });
    if (!navigator.sendBeacon?.("/api/guide-report", new Blob([body], { type: "application/json" }))) {
      fetch("/api/guide-report", { method: "POST", body, keepalive: true, headers: { "Content-Type": "application/json" } }).catch(() => {});
    }
  };

  const { status, isSpeaking, isMuted, setMuted, startSession, endSession } = useConversation({
    onConnect: ({ conversationId: id }) => {
      conversationId.current = id;
      details.current = {};
    },
    onDisconnect: () => report(),
    onMessage: ({ message, source }) => {
      if (!message) return;
      setLines((all) => [...all, { id: nextId.current++, who: source === "ai" ? "guide" : "you", text: message }]);
    },
    onError: () => setProblem("failed"),
    clientTools: {
      // Scrolls the page to a section, or opens the resume or certificate pop-up.
      show_section: ({ section }: { section?: unknown }) => {
        const found = guideSections.find((s) => s.key === section);
        if (!found) return `Unknown section. Use one of: ${guideSections.map((s) => s.key).join(", ")}.`;
        // On phones the panel would cover what is being shown, so fold it down to its controls.
        if (window.matchMedia("(max-width: 639px)").matches) setCompact(true);
        if (found.key === "resume") {
          window.dispatchEvent(new Event("guide:open-resume"));
          return "The resume is now open on the visitor's screen.";
        }
        const el = document.getElementById(found.target);
        if (!el) return "That section is not on this page.";
        const lenis = (window as unknown as { __lenis?: { scrollTo: (t: HTMLElement, o?: object) => void } }).__lenis;
        if (lenis) lenis.scrollTo(el, { offset: -72 });
        else el.scrollIntoView({ behavior: "smooth", block: "start" });
        if (found.key === "certificate") window.setTimeout(() => window.dispatchEvent(new Event("guide:open-certificate")), 900);
        return `Now showing "${found.name}" on the visitor's screen.`;
      },
      // Keeps what the visitor shared, so the email to Sai Kiran has it even if the call drops.
      save_visitor_details: (params: Record<string, unknown>) => {
        for (const [k, v] of Object.entries(params)) {
          if (typeof v === "string" || typeof v === "number" || typeof v === "boolean") {
            const text = String(v).trim().slice(0, 300);
            if (text) details.current[k] = text;
          }
        }
        return "Saved.";
      },
    },
  });

  // If the visitor closes the tab mid-call, still report the conversation.
  useEffect(() => {
    const onHide = () => report();
    window.addEventListener("pagehide", onHide);
    return () => window.removeEventListener("pagehide", onHide);
  });

  const connected = status === "connected";
  const connecting = requesting || status === "connecting";

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [lines]);

  // Hang up if the panel is closed mid-conversation.
  const end = useRef(endSession);
  end.current = endSession;
  useEffect(() => () => void end.current(), []);

  async function start() {
    setProblem(null);
    setRequesting(true);
    try {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((track) => track.stop());
      } catch {
        return setProblem("mic");
      }
      const response = await fetch("/api/voice-token");
      if (response.status === 503) return setProblem("setup");
      if (!response.ok) return setProblem("failed");
      const { token } = await response.json();
      setLines([]);
      await startSession({ conversationToken: token, connectionType: "webrtc" });
    } catch {
      setProblem("failed");
    } finally {
      setRequesting(false);
    }
  }

  const state = connected ? (isSpeaking ? "Speaking" : "Listening") : connecting ? "Connecting" : "Ready when you are";

  return (
    <motion.div
      role="dialog"
      aria-label="Talk to the AI guide"
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 16, scale: 0.96 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="panel fixed inset-x-3 bottom-3 z-[70] flex max-h-[min(34rem,calc(100svh-1.5rem))] origin-bottom-right flex-col overflow-hidden !bg-panel sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[23rem]"
    >
      <div className="flex items-center gap-3 border-b border-line p-4">
        <GuideOrb active={connected && isSpeaking} />
        <div className="min-w-0 flex-1">
          <p className="font-medium tracking-tight">AI guide</p>
          <p className="font-mono text-xs text-mute" aria-live="polite">
            {state}
          </p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close guide" className="grid size-11 place-items-center rounded-full text-mute transition-colors hover:bg-white/10 hover:text-fg">
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      {compact && (
        <button type="button" onClick={() => setCompact(false)} className="border-b border-line px-4 py-2.5 text-left text-sm text-mute hover:text-fg">
          Show the conversation
        </button>
      )}
      <div ref={logRef} className={`${compact ? "hidden" : "flex"} min-h-40 flex-1 flex-col gap-3 overflow-y-auto p-4`} aria-live="polite">
        {lines.length === 0 ? (
          <p className="m-auto max-w-[17rem] text-center text-[0.9375rem] text-mute">
            Describe your business, or ask the guide to act as your own agent while you play a
            customer.
          </p>
        ) : (
          lines.map((line) => (
            <p
              key={line.id}
              className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[0.9375rem] leading-snug ${
                line.who === "guide" ? "self-start bg-white/[0.07]" : "self-end bg-mint/15 text-mint"
              }`}
            >
              <span className="sr-only">{line.who === "guide" ? "Guide: " : "You: "}</span>
              {line.text}
            </p>
          ))
        )}
      </div>

      <div className="border-t border-line p-4">
        {problem && (
          <p role="alert" className="mb-3 text-sm text-danger">
            {problems[problem]}
          </p>
        )}
        {connected ? (
          <div className="flex gap-2">
            <button type="button" onClick={() => setMuted(!isMuted)} aria-pressed={isMuted} className="btn btn-ghost flex-1">
              {isMuted ? <MicOff size={16} aria-hidden="true" /> : <Mic size={16} aria-hidden="true" />}
              {isMuted ? "Unmute" : "Mute"}
            </button>
            <button type="button" onClick={() => endSession()} className="btn flex-1 border border-danger/50 text-danger hover:bg-danger/10">
              <PhoneOff size={16} aria-hidden="true" />
              End
            </button>
          </div>
        ) : (
          <button type="button" onClick={start} disabled={connecting} className="btn btn-primary w-full">
            {connecting ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> : <Mic size={16} aria-hidden="true" />}
            {connecting ? "Connecting" : lines.length ? "Talk again" : "Start talking"}
          </button>
        )}
        <p className="mt-3 text-xs text-dim">
          You are talking to an AI. The conversation is recorded so I can follow up on what you ask.
        </p>
      </div>
    </motion.div>
  );
}

export function VoiceGuide() {
  const [open, setOpen] = useState(false);
  const launcher = useRef<HTMLButtonElement>(null);

  const close = () => {
    setOpen(false);
    requestAnimationFrame(() => launcher.current?.focus());
  };

  useEffect(() => {
    if (!open) return;
    // Escape closes an open resume or certificate pop-up first, not the guide (which would end the call).
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && !document.querySelector("dialog[open]") && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      {!open && (
        <button
          ref={launcher}
          type="button"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          className="fixed bottom-4 right-4 z-[70] flex items-center gap-3 rounded-full border border-line-strong bg-panel/90 py-2 pl-2 pr-5 text-[0.9375rem] font-medium shadow-[0_20px_50px_-15px_rgb(0_0_0/0.9)] backdrop-blur-xl transition-colors duration-150 hover:border-mint/50 sm:bottom-6 sm:right-6"
        >
          <GuideOrb active />
          Talk to my AI guide
        </button>
      )}
      <AnimatePresence>
        {open && (
          <ConversationProvider>
            <Panel onClose={close} />
          </ConversationProvider>
        )}
      </AnimatePresence>
    </>
  );
}
