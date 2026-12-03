"use client";

import { ArrowUpRight, FileText, Mail } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { ResumeModal } from "./ResumeModal";
import { resume } from "@/lib/resume";
import { Reveal } from "./Reveal";
import { TalenserWork } from "./TalenserWork";
import { Tilt } from "./Tilt";

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.95v5.66H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
    </svg>
  );
}

const EMAIL_SUBJECT = "Opportunity for an AI Full Stack Developer";

// A plain mailto: link does nothing on computers with no mail app set up, which is
// most Windows PCs where people use Gmail in the browser. Phones and tablets keep
// mailto (it opens the Gmail or Mail app). On desktop the button opens a Gmail
// compose window addressed to Sai Kiran and also copies the address, so anyone on
// Outlook or another service can paste it.
function EmailButton() {
  const [copied, setCopied] = useState(false);
  const mailto = `mailto:${resume.email}?subject=${encodeURIComponent(EMAIL_SUBJECT)}`;

  const onClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (window.matchMedia("(pointer: coarse)").matches) return; // phone: let mailto open the mail app
    e.preventDefault();
    const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(resume.email)}&su=${encodeURIComponent(EMAIL_SUBJECT)}`;
    window.open(gmail, "_blank", "noopener");
    navigator.clipboard?.writeText(resume.email).then(
      () => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2600);
      },
      () => {},
    );
  };

  return (
    <a href={mailto} onClick={onClick} className="btn btn-ghost" title={resume.email}>
      <Mail size={16} aria-hidden="true" />
      <span aria-live="polite">{copied ? "Email copied" : "Email me"}</span>
    </a>
  );
}

// Miniature of the real resume, rendered from the same data as the PDF.
function ResumeSheet() {
  const r = resume;
  return (
    <div className="h-full w-full overflow-hidden rounded-[0.6rem] bg-[#fbfbf9] p-[7%] font-[Arial,Helvetica,sans-serif] text-[#16181b] shadow-[0_40px_80px_-30px_rgb(0_0_0/0.95),0_0_0_1px_rgb(255_255_255/0.4)]">
      <p className="text-[0.62rem] font-bold leading-none tracking-wide">{r.name.toUpperCase()}</p>
      <p className="mt-[0.2rem] text-[0.36rem] font-bold">{r.title}</p>
      <p className="mt-[0.15rem] text-[0.27rem] text-[#444]">
        {r.location} · {r.phone} · {r.linkedin} · {r.portfolio}
      </p>
      {[
        { h: "Professional Summary", body: <p>{r.summary}</p> },
        {
          h: "Technical Skills",
          body: r.skills.map((s) => (
            <p key={s.group}>
              <b>{s.group}:</b> {s.items.join(", ")}
            </p>
          )),
        },
        {
          h: "Professional Experience",
          body: (
            <>
              <p>
                <b>{r.experience[0].company}</b> · {r.experience[0].roles[0].title} · {r.experience[0].roles[0].dates}
              </p>
              <ul className="list-disc pl-[0.5rem]">
                {r.experience[0].bullets.slice(0, 5).map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </>
          ),
        },
        {
          h: "Projects",
          body: (
            <>
              <p>
                <b>{r.projects[0].name}</b> · {r.projects[0].stack}
              </p>
              <ul className="list-disc pl-[0.5rem]">
                {r.projects[0].bullets.slice(0, 3).map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </>
          ),
        },
        { h: "Education", body: <p>{r.education.degree}, {r.education.school}</p> },
      ].map((section) => (
        <div key={section.h} className="mt-[0.45rem]">
          <p className="border-b-[0.5px] border-[#16181b] pb-[0.08rem] text-[0.32rem] font-bold uppercase tracking-wider">{section.h}</p>
          <div className="mt-[0.15rem] text-[0.26rem] leading-[1.45] text-[#2b2e33]">{section.body}</div>
        </div>
      ))}
    </div>
  );
}

// Two short clips of me, played back to back. Falls back to my photo with reduced motion.
const reel = ["/media/me-walk.mp4", "/media/me-intro.mp4"];

function MeReel() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLVideoElement>(null);
  const [clip, setClip] = useState(0);
  useEffect(() => {
    ref.current?.play().catch(() => {});
  }, [clip]);
  if (reduce) {
    return (
      <img src="/images/saikiran.jpg" alt={`${resume.name}, AI Full Stack Developer`} width={1122} height={1402} className="h-full w-full object-cover" />
    );
  }
  return (
    <video
      ref={ref}
      key={clip}
      src={reel[clip]}
      poster={reel[clip].replace(".mp4", ".jpg")}
      muted
      playsInline
      autoPlay
      preload="metadata"
      onEnded={() => setClip((c) => (c + 1) % reel.length)}
      aria-label={`Short video of ${resume.name}`}
      className="h-full w-full object-cover"
    />
  );
}

const highlights = [
  { value: "1 yr", label: "At Talenser, intern to full-time" },
  { value: "~80%", label: "Of the Talenser platform built end to end" },
  { value: "This site", label: "Voice agent, 3D UI and lead capture" },
];

export function Builder() {
  const reduce = useReducedMotion();
  const [resumeOpen, setResumeOpen] = useState(false);

  // The voice guide can open the resume when a visitor asks to see it.
  useEffect(() => {
    const open = () => setResumeOpen(true);
    window.addEventListener("guide:open-resume", open);
    return () => window.removeEventListener("guide:open-resume", open);
  }, []);
  const float = (delay: number) =>
    reduce ? {} : { animate: { y: [0, -10, 0] }, transition: { duration: 6, repeat: Infinity, ease: "easeInOut" as const, delay } };

  return (
    <section id="builder" aria-labelledby="builder-title" className="relative isolate overflow-hidden border-t border-line">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_55%_60%_at_75%_45%,rgb(135_155_216/0.12),transparent),radial-gradient(ellipse_40%_40%_at_10%_90%,rgb(127_220_199/0.08),transparent)]" />
      <div className="shell grid items-center gap-16 py-20 lg:grid-cols-[1fr_1.05fr] lg:py-32">
        <div>
          <Reveal from="left">
            
            <h2 id="builder-title" className="h2">
              Hi, I&apos;m {resume.shortName}. I built every part of this site.
            </h2>
            <p className="lead mt-6 max-w-[34rem]">
              I&apos;m an AI Full Stack Developer and AI Automation Engineer in Hyderabad. I design the
              product, build it with AI-assisted development, and stay with it until it works in
              production. That includes this site, its 3D interface, the live voice agent and the lead flow.
            </p>
          </Reveal>

          <Reveal delay={0.1}>
            <dl className="mt-10 grid grid-cols-3 gap-4 border-y border-line py-6">
              {highlights.map((h) => (
                <div key={h.label} className="flex flex-col">
                  <dt className="order-2 mt-1.5 text-[0.8125rem] leading-snug text-mute">{h.label}</dt>
                  <dd className="text-[clamp(1.25rem,2.4vw,1.75rem)] font-medium tracking-tight">{h.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <Reveal delay={0.15} className="mt-9 flex flex-wrap gap-3">
            <button type="button" onClick={() => setResumeOpen(true)} className="btn btn-primary" aria-haspopup="dialog">
              <FileText size={16} aria-hidden="true" />
              View resume
            </button>
            <EmailButton />
            <a href={`https://${resume.linkedin}`} target="_blank" rel="noopener" className="btn btn-ghost">
              <LinkedInIcon />
              LinkedIn
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </Reveal>
        </div>

        {/* Photo and resume, layered at different depths */}
        <Reveal from="scale" className="relative mx-auto w-full max-w-[34rem]">
          <div className="relative aspect-[1/1.08]">
            <motion.div className="absolute left-0 top-0 w-[56%]" {...float(0)}>
              <Tilt max={8} className="aspect-[9/16] rounded-[1.75rem]">
                <div className="relative h-full w-full overflow-hidden rounded-[1.75rem] border border-line-strong">
                  <MeReel />
                  <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-ink/80 to-transparent" />
                  <div className="absolute inset-x-0 top-0 p-5" style={{ transform: "translateZ(40px)" }}>
                    <p className="font-display text-lg font-semibold tracking-tight">{resume.name}</p>
                    <p className="mt-0.5 text-[0.75rem] text-mint">AI full stack and automation</p>
                  </div>
                  <p className="absolute bottom-3 left-3 rounded-full bg-black/55 px-2.5 py-1 text-[0.6875rem] text-fg/80">
                    AI-generated video
                  </p>
                </div>
              </Tilt>
            </motion.div>

            <motion.div className="absolute bottom-0 right-0 z-10 w-[56%]" {...float(1.2)}>
              <button
                type="button"
                onClick={() => setResumeOpen(true)}
                aria-haspopup="dialog"
                aria-label="Open my full resume"
                className="group block w-full cursor-zoom-in rotate-[5deg] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:rotate-0"
              >
                <Tilt max={14} className="aspect-[1/1.414] rounded-[0.6rem]">
                  <ResumeSheet />
                  <span
                    className="absolute -bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border border-line-strong bg-panel px-3 py-1.5 text-[0.75rem] font-medium text-fg opacity-0 shadow-lg transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
                    style={{ transform: "translateZ(60px)" }}
                  >
                    <FileText size={12} aria-hidden="true" /> Open resume
                  </span>
                </Tilt>
              </button>
            </motion.div>

            <motion.span
              aria-hidden="true"
              className="absolute right-[6%] top-[8%] flex items-center gap-2 rounded-full border border-mint/30 bg-panel/90 px-3.5 py-2 text-[0.75rem] font-medium text-mint backdrop-blur"
              {...float(0.6)}
            >
              <span className="size-1.5 animate-pulse-soft rounded-full bg-mint" />
              Open to AI full stack and automation roles
            </motion.span>
          </div>
        </Reveal>
      </div>
      <TalenserWork />
      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </section>
  );
}
