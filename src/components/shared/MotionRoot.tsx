"use client";

import { useEffect } from "react";
import type Lenis from "lenis";
import { EASE_OUT, engineState, gsap, prefersReducedMotion, ScrollTrigger, setLenis, SplitText } from "@/lib/motion";

/** Not yet scrolled to: anything already on screen keeps what the visitor is reading. */
const isBelowFold = (el: Element) => el.getBoundingClientRect().top > window.innerHeight * 0.88;

/**
 * Site-wide motion: Lenis smooth scrolling driven by GSAP's ticker, and the
 * quiet supporting reveals that sit under the hero's engine sequence.
 * Swiping stays native on touch, but links there still go through Lenis: a
 * native smooth scroll is cut short whenever ScrollTrigger re-measures.
 * Mounted last in the page so every section exists when it runs.
 */
export function MotionRoot() {
  useEffect(() => {
    let lenis: Lenis | null = null;
    let disposed = false;
    const tick = (time: number) => lenis?.raf(time * 1000);

    // from here on a script that fails to load no longer takes the page's motion down
    document.documentElement.dataset.ready = "";

    const startLenis = async () => {
      const { default: LenisScroll } = await import("lenis");
      if (disposed) return;
      lenis = new LenisScroll({ lerp: 0.085, wheelMultiplier: 0.95, anchors: true });
      setLenis(lenis);
      if (process.env.NODE_ENV !== "production") {
        (window as unknown as { __lenis?: Lenis }).__lenis = lenis; // dev-only test handle
        (window as unknown as { __engine?: typeof engineState }).__engine = engineState;
      }
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    };
    if (!prefersReducedMotion()) startLenis().catch(() => {}); // native scrolling still works

    const mm = gsap.matchMedia();
    const setUpReveals = () => mm.add("(prefers-reduced-motion: no-preference)", () => {
      // Section headings: each line rises out of its own mask
      const splits = gsap.utils.toArray<HTMLElement>("[data-split]").filter(isBelowFold).map((el) =>
        SplitText.create(el, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 105,
              duration: 1.15,
              ease: EASE_OUT,
              stagger: 0.09,
              scrollTrigger: { trigger: el, start: "top 88%", once: true },
            }),
        })
      );

      // Team portraits: the frame opens as it scrolls in, the photo settles
      gsap.utils.toArray<HTMLElement>("[data-clip]").forEach((el) => {
        const img = el.querySelector("[data-clip-img]");
        const st = { trigger: el, start: "top 98%", end: "top 50%", scrub: 0.6 };
        gsap.fromTo(
          el,
          { clipPath: "inset(16% 12% 16% 12% round 16px)" },
          { clipPath: "inset(0% 0% 0% 0% round 16px)", ease: "none", scrollTrigger: st }
        );
        if (img) gsap.fromTo(img, { scale: 1.28 }, { scale: 1, ease: "none", scrollTrigger: st });
      });

      // Intro pipeline: the rail draws with scroll and lights each stage it reaches
      gsap.utils.toArray<HTMLElement>("[data-pipeline]").forEach((pipe) => {
        const line = pipe.querySelector("[data-pipeline-line]");
        const stops = gsap.utils.toArray<HTMLElement>("[data-stop]", pipe);
        const horizontal = () => window.matchMedia("(min-width: 1024px)").matches;
        gsap.fromTo(
          line,
          { scaleX: () => (horizontal() ? 0 : 1), scaleY: () => (horizontal() ? 1 : 0) },
          {
            scaleX: 1,
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: pipe,
              start: "top 78%",
              end: () => (horizontal() ? "top 30%" : "bottom 55%"),
              scrub: 0.5,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                pipe.classList.toggle("is-done", self.progress > 0.97);
                stops.forEach((s, i) =>
                  s.classList.toggle("is-lit", self.progress >= i / (stops.length - 1) - 0.02)
                );
              },
            },
          }
        );
      });

      // About statement: words brighten as the paragraph scrolls through
      const wordSplits = gsap.utils.toArray<HTMLElement>("[data-scrub-words]").map((el) =>
        SplitText.create(el, {
          type: "words",
          autoSplit: true,
          onSplit: (self) =>
            gsap.fromTo(
              self.words,
              { opacity: 0.16 },
              {
                opacity: 1,
                stagger: 0.1,
                ease: "none",
                scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: 0.4 },
              }
            ),
        })
      );

      // Footer wordmark rises out of the floor as the page ends
      gsap.utils.toArray<HTMLElement>("[data-wordmark]").forEach((el) => {
        gsap.from(el, {
          yPercent: 45,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom bottom", scrub: 0.5 },
        });
      });

      return () => [...splits, ...wordSplits].forEach((s) => s.revert());
    });

    // Measuring every section takes a phone long enough to feel; let the page
    // answer its first touches before that. All of it sits below the fold.
    const idle = window.requestIdleCallback?.(setUpReveals, { timeout: 1000 });
    const timer = idle === undefined ? window.setTimeout(setUpReveals, 200) : undefined;

    // Layout shifts (project filters, late images) move every trigger below them
    let pending = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(() => ScrollTrigger.refresh());
    });
    ro.observe(document.body);

    return () => {
      disposed = true;
      if (idle !== undefined) window.cancelIdleCallback(idle);
      window.clearTimeout(timer);
      ro.disconnect();
      cancelAnimationFrame(pending);
      mm.revert();
      gsap.ticker.remove(tick);
      lenis?.destroy();
      setLenis(null);
    };
  }, []);

  return null;
}
