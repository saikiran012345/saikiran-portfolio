"use client";

import { Download, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { resume } from "@/lib/resume";
import { ResumeDocument, resumeDocCss } from "./ResumeDocument";

type LenisLike = { stop: () => void; start: () => void };

// Full resume in a pop-up. Uses the native <dialog>, which gives us Escape to close,
// focus kept inside, and the rest of the page made inert while it is open.
export function ResumeModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const lenis = (window as unknown as { __lenis?: LenisLike }).__lenis;
    if (open && !dialog.open) {
      dialog.showModal();
      lenis?.stop();
      document.documentElement.style.overflow = "hidden";
    } else if (!open && dialog.open) {
      dialog.close();
    }
    if (!open) {
      lenis?.start();
      document.documentElement.style.overflow = "";
    }
  }, [open]);

  const fileName = `${resume.name.replace(/\s+/g, "-")}-Resume.pdf`;

  return (
    <dialog
      ref={ref}
      aria-labelledby="resume-dialog-title"
      onClose={onClose}
      onClick={(e) => {
        // A click on the dimmed backdrop (the dialog element itself) closes it.
        if (e.target === e.currentTarget) onClose();
      }}
      className="resume-dialog m-auto h-[min(92svh,60rem)] w-[min(94vw,52rem)] max-w-none overflow-hidden rounded-2xl border border-line-strong bg-panel p-0 text-fg shadow-[0_40px_120px_-20px_rgb(0_0_0/0.9)]"
    >
      <style>{resumeDocCss}</style>
      <div className="flex h-full flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <p id="resume-dialog-title" className="truncate font-display text-[0.9375rem] font-semibold tracking-[-0.01em]">
              {resume.name}, resume
            </p>
            <p className="text-xs text-dim">One page, ATS friendly. Last updated December 2026.</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <a href="/resume.pdf" download={fileName} className="btn btn-primary !min-h-10 !px-4 text-sm">
              <Download size={15} aria-hidden="true" />
              <span className="hidden sm:inline">Download PDF</span>
              <span className="sm:hidden">PDF</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume"
              className="grid size-10 place-items-center rounded-full border border-line-strong text-mute transition-colors hover:border-fg/40 hover:text-fg"
            >
              <X size={17} aria-hidden="true" />
            </button>
          </div>
        </header>

        <div data-lenis-prevent className="flex-1 overflow-y-auto overscroll-contain bg-[#2a2d31] p-3 sm:p-6">
          <div className="mx-auto w-full max-w-[46rem] rounded-sm bg-white px-5 py-6 shadow-[0_20px_50px_-20px_rgb(0_0_0/0.8)] sm:px-10 sm:py-10">
            <ResumeDocument />
          </div>
        </div>
      </div>
    </dialog>
  );
}
