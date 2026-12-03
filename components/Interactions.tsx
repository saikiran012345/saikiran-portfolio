"use client";

import Lenis from "lenis";
import { motion, useScroll, useSpring } from "motion/react";
import { useEffect } from "react";

// Site-wide micro-interactions, wired once with event delegation:
// - magnetic buttons with a cursor-following glow and a press ripple
// - spotlight borders on cards marked .spotlight
// - inertial smooth scrolling, including in-page anchor links
export function Interactions() {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.4 });

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    let active: HTMLElement | null = null;

    const onMove = (e: PointerEvent) => {
      const target = e.target as Element | null;

      const card = target?.closest<HTMLElement>(".spotlight");
      if (card) {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--sx", `${e.clientX - r.left}px`);
        card.style.setProperty("--sy", `${e.clientY - r.top}px`);
      }

      const btn = target?.closest<HTMLElement>(".btn");
      if (active && active !== btn) {
        active.style.setProperty("--tx", "0px");
        active.style.setProperty("--ty", "0px");
        active = null;
      }
      if (!btn) return;
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      btn.style.setProperty("--mx", `${x}px`);
      btn.style.setProperty("--my", `${y}px`);
      if (!reduce && fine) {
        btn.style.setProperty("--tx", `${(x - r.width / 2) * 0.18}px`);
        btn.style.setProperty("--ty", `${(y - r.height / 2) * 0.28}px`);
        active = btn;
      }
    };

    const onDown = (e: PointerEvent) => {
      const btn = (e.target as Element | null)?.closest<HTMLElement>(".btn");
      if (!btn || reduce) return;
      const r = btn.getBoundingClientRect();
      const size = Math.max(r.width, r.height) * 2.2;
      const ripple = document.createElement("span");
      ripple.className = "ripple";
      ripple.style.width = ripple.style.height = `${size}px`;
      ripple.style.left = `${e.clientX - r.left - size / 2}px`;
      ripple.style.top = `${e.clientY - r.top - size / 2}px`;
      btn.appendChild(ripple);
      ripple.addEventListener("animationend", () => ripple.remove());
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerdown", onDown, { passive: true });

    let lenis: Lenis | null = null;
    let frame = 0;
    const onAnchor = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link || !lenis) return;
      const id = link.getAttribute("href")!;
      const target = id === "#top" ? 0 : document.querySelector<HTMLElement>(id);
      if (target === null) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -72, duration: 1.3 });
      history.replaceState(null, "", id);
    };

    if (!reduce) {
      document.documentElement.style.scrollBehavior = "auto";
      lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.95 });
      // Exposed so the resume pop-up can pause page scrolling while it is open.
      (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
      const raf = (time: number) => {
        lenis?.raf(time);
        frame = requestAnimationFrame(raf);
      };
      frame = requestAnimationFrame(raf);
      document.addEventListener("click", onAnchor);
    }

    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("click", onAnchor);
      cancelAnimationFrame(frame);
      lenis?.destroy();
    };
  }, []);

  return (
    <motion.div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-[80] h-[2px] origin-left bg-gradient-to-r from-mint via-iris to-mint"
      style={{ scaleX: progress }}
    />
  );
}
