"use client";

import { Download, Expand, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Reveal } from "./Reveal";
import { Tilt } from "./Tilt";

const certificate = {
  image: "/certificates/talenser-experience.jpg",
  pdf: "/certificates/talenser-experience.pdf",
  width: 2339,
  height: 1653,
  title: "Experience certificate, Talenser",
  issued: "3 December 2026",
  issuer: "Palle Rahul Reddy, Founder, Talenser",
  alt: "Talenser experience certificate certifying that Palle Saikiran Reddy worked as an AI-Native Full Stack Developer, building and maintaining the platform end to end and designing AI agents and automation workflows. Issued 3 December 2026, signed by Palle Rahul Reddy, Founder.",
  skills: ["AI automation", "AI agents", "Frontend", "Backend", "Full stack"],
};

type LenisLike = { stop: () => void; start: () => void };

export function Certificates() {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  // The voice guide can open the certificate when a visitor asks to see it.
  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener("guide:open-certificate", show);
    return () => window.removeEventListener("guide:open-certificate", show);
  }, []);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    const lenis = (window as unknown as { __lenis?: LenisLike }).__lenis;
    if (open && !d.open) {
      d.showModal();
      lenis?.stop();
      document.documentElement.style.overflow = "hidden";
    } else if (!open && d.open) {
      d.close();
    }
    if (!open) {
      lenis?.start();
      document.documentElement.style.overflow = "";
    }
  }, [open]);

  return (
    <section id="certificates" aria-labelledby="certificates-title" className="border-t border-line">
      <div className="shell grid items-center gap-12 py-20 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:py-28">
        <Reveal from="left">
          <h2 id="certificates-title" className="h2">
            Certified by the company I build for.
          </h2>
          <p className="lead mt-6 max-w-[30rem]">
            Talenser&apos;s founder issued this on {certificate.issued}. It covers my work as an
            AI-native full stack developer: the platform end to end, the AI agents and the automation
            workflows.
          </p>
          <ul className="mt-8 flex flex-wrap gap-2" aria-label="Skills named on the certificate">
            {certificate.skills.map((s) => (
              <li key={s} className="rounded-full border border-line-strong px-3 py-1.5 text-[0.8125rem] text-mute">
                {s}
              </li>
            ))}
          </ul>
          <div className="mt-9 flex flex-wrap gap-3">
            <button type="button" onClick={() => setOpen(true)} className="btn btn-primary" aria-haspopup="dialog">
              <Expand size={16} aria-hidden="true" />
              View certificate
            </button>
            <a href={certificate.pdf} download="Palle-Saikiran-Reddy-Talenser-Experience-Certificate.pdf" className="btn btn-ghost">
              <Download size={16} aria-hidden="true" />
              Download PDF
            </a>
          </div>
        </Reveal>

        <Reveal from="right" delay={0.1}>
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open the Talenser experience certificate full size"
            className="group block w-full cursor-zoom-in"
          >
            <Tilt max={6} className="rounded-xl">
              <img
                src={certificate.image}
                alt={certificate.alt}
                width={certificate.width}
                height={certificate.height}
                loading="lazy"
                className="w-full rounded-xl border border-line-strong shadow-[0_40px_80px_-30px_rgb(0_0_0/0.9)] transition-[border-color] duration-300 group-hover:border-mint/50"
              />
            </Tilt>
          </button>
          <p className="mt-3 text-center text-xs text-dim">Click to see it full size</p>
        </Reveal>
      </div>

      <dialog
        ref={dialog}
        aria-label={certificate.title}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpen(false);
        }}
        className="resume-dialog m-auto w-[min(96vw,80rem)] max-w-none overflow-hidden rounded-2xl border border-line-strong bg-panel p-0 text-fg"
      >
        <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
          <p className="truncate font-display text-[0.9375rem] font-semibold">{certificate.title}</p>
          <div className="flex shrink-0 items-center gap-2">
            <a href={certificate.pdf} download="Palle-Saikiran-Reddy-Talenser-Experience-Certificate.pdf" className="btn btn-primary !min-h-10 !px-4 text-sm">
              <Download size={15} aria-hidden="true" />
              <span className="hidden sm:inline">Download PDF</span>
              <span className="sm:hidden">PDF</span>
            </a>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close certificate"
              className="grid size-10 place-items-center rounded-full border border-line-strong text-mute transition-colors hover:text-fg"
            >
              <X size={17} aria-hidden="true" />
            </button>
          </div>
        </header>
        <div data-lenis-prevent className="max-h-[80svh] overflow-auto bg-[#2a2d31] p-3 sm:p-5">
          <img src={certificate.image} alt={certificate.alt} width={certificate.width} height={certificate.height} className="mx-auto w-full rounded-md" />
        </div>
      </dialog>
    </section>
  );
}
