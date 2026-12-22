"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import type Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger, SplitText);

export { gsap, ScrollTrigger, SplitText };

/** Confident arrival curve shared by every GSAP tween on the site. */
export const EASE_OUT = "expo.out";

let lenis: Lenis | null = null;

export function setLenis(instance: Lenis | null) {
  lenis = instance;
}

/** The active smooth-scroll instance, or null under reduced motion. */
export function getLenis() {
  return lenis;
}

/** Pause smooth scrolling while an overlay owns the wheel (modal, menu). */
export function lockScroll(locked: boolean) {
  if (locked) lenis?.stop();
  else lenis?.start();
}

/**
 * Go to a section from an overlay that is closing. The page is still locked
 * while the tap is handled, so a plain anchor's scroll is dropped or cut short:
 * wait for the unlock to land, then scroll.
 */
export function scrollToSection(hash: string) {
  window.setTimeout(() => {
    const el = document.querySelector<HTMLElement>(hash);
    if (!el) return;
    history.pushState(null, "", hash);
    if (lenis) lenis.scrollTo(el);
    else el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, 60);
}

export function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Shared state between the hero's scroll timeline (writer) and the WebGL
 * engine's render loop (reader). Plain object so GSAP can tween it directly.
 *
 * phase: 0 network → 1 eX mark → 2 blueprint grid → 3 dispersed field
 * fade:  canvas opacity multiplier (drops to an ambient level past the hero)
 */
export const engineState = {
  phase: 0,
  fade: 1,
};

/**
 * Scroll to a project in the Work section and ring it briefly, so a link from
 * a service or a person lands visibly on the proof it points at.
 */
export function jumpToProject(id: string) {
  // select first, then measure once the selected project has opened
  window.dispatchEvent(new CustomEvent("work:select", { detail: id }));
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const el = document.getElementById(`project-${id}`);
      if (!el) return;
      const desktop = window.matchMedia("(min-width: 1024px)").matches;
      // small screens: clear the bar and the sticky project strip above the project
      const strip = document.querySelector<HTMLElement>("[data-work-strip]");
      const offset = desktop ? window.innerHeight * 0.22 : 72 + (strip?.offsetHeight ?? 0) + 12;
      const target = el.getBoundingClientRect().top + window.scrollY - offset;
      if (lenis) lenis.scrollTo(target, { duration: 1.2 });
      else window.scrollTo({ top: target, behavior: prefersReducedMotion() ? "auto" : "smooth" });
      el.classList.remove("is-flash");
      window.setTimeout(() => {
        void el.offsetWidth; // restart the animation if it is already running
        el.classList.add("is-flash");
        window.setTimeout(() => el.classList.remove("is-flash"), 1700);
      }, lenis ? 1000 : 400);
    })
  );
}
