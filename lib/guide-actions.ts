"use client";

// Lets the voice guide drive the page during a tour. Each section registers the actions it
// supports (pick an agent card, move the calculator sliders, change walkthrough scene...)
// with useGuideAction; the guide's client tools call them through runGuideAction.

import { useEffect, useRef } from "react";

type Args = Record<string, unknown>;
type Handler = (args: Args) => string | Promise<string>;

const handlers = new Map<string, Handler>();

export async function runGuideAction(name: string, args: Args = {}) {
  const handler = handlers.get(name);
  if (!handler) return "That part of the page is not available right now.";
  return handler(args);
}

export function useGuideAction(name: string, handler: Handler) {
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    const run: Handler = (args) => ref.current(args);
    handlers.set(name, run);
    return () => {
      if (handlers.get(name) === run) handlers.delete(name);
    };
  }, [name]);
}

// The guide panel sits at the bottom right. While it is open, leave room for it.
const NAV = 72;
// The slim tour bar sits over the top menu on desktop and along the bottom on phones.
export const guidePanelRoom = () => {
  const kind = document.querySelector("[data-guide-panel]")?.getAttribute("data-guide-panel");
  if (kind === "bar") return window.matchMedia("(min-width: 1024px)").matches ? 16 : 84;
  return kind === "panel" ? 170 : 24;
};

// Position from layout rather than getBoundingClientRect, so reveal animations
// (which shift and scale elements while they fade in) do not throw the maths off.
function layoutBox(el: HTMLElement) {
  let top = 0;
  for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) top += n.offsetTop;
  return { top, height: el.offsetHeight };
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Scrolls so the element is fully in view: centred if it fits, otherwise from its top.
export async function guideScrollTo(el: Element | null, { align = "fit" }: { align?: "fit" | "start" } = {}) {
  if (!el) return;
  const rect = layoutBox(el as HTMLElement);
  const room = window.innerHeight - NAV - guidePanelRoom();
  let target = rect.top - NAV - 12;
  if (align === "fit" && rect.height < room) target -= (room - rect.height) / 2;
  target = Math.max(0, target);
  if (Math.abs(target - window.scrollY) < 8) return;
  const lenis = (window as unknown as { __lenis?: { scrollTo: (t: number, o?: object) => void } }).__lenis;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (lenis) lenis.scrollTo(target, { duration: reduce ? 0 : 1.1, immediate: reduce });
  else window.scrollTo({ top: target, behavior: reduce ? "auto" : "smooth" });
  await wait(reduce ? 50 : 1150);
}

// A short mint outline so the visitor sees exactly what the guide is talking about.
export function guideHighlight(el: Element | null, ms = 3200) {
  if (!el) return;
  el.classList.add("guide-focus");
  window.setTimeout(() => el.classList.remove("guide-focus"), ms);
}

export const isPhone = () => window.matchMedia("(max-width: 1023px)").matches;

// Lets the guide's page actions be tried from the browser console in development.
if (typeof window !== "undefined" && process.env.NODE_ENV !== "production") {
  Object.assign(window, { __guide: { runGuideAction, guideScrollTo, guideHighlight } });
}
