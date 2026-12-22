"use client";

import { useEffect, useRef } from "react";
import { ALL_TECH } from "@/data/technologies";
import { gsap, ScrollTrigger } from "@/lib/motion";

/**
 * One thin band of the stack drifting sideways; scrolling pushes it.
 * The tools behind each project are listed in its case study.
 */
export function Technologies() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const track = root.querySelector<HTMLElement>("[data-marquee-track]");
      if (!track) return;
      const tween = gsap.fromTo(track, { xPercent: 0 }, { xPercent: -50, duration: 50, ease: "none", repeat: -1, paused: true });
      // start deep into the loop so scrolling up can run it backwards indefinitely
      tween.totalTime(50 * 200);
      const st = ScrollTrigger.create({
        trigger: root,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => (self.isActive ? tween.play() : tween.pause()),
        onUpdate: (self) => {
          const dir = self.direction || 1;
          const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 260, 8);
          gsap.to(tween, { timeScale: boost * dir, duration: 0.25, overwrite: true });
          gsap.to(tween, { timeScale: dir, duration: 1.4, delay: 0.25, overwrite: false });
        },
      });
      return () => st.kill();
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="technologies" data-section="technologies" aria-labelledby="tech-title" className="relative py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <h2 id="tech-title" className="text-sm font-medium text-muted">
          Tools we ship with
        </h2>
        <p className="sr-only">{ALL_TECH.join(", ")}</p>
      </div>
      <div
        ref={ref}
        aria-hidden
        className="mt-4 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]"
      >
        <div className="flex w-max" data-marquee-track>
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center">
              {ALL_TECH.map((t) => (
                <span key={t} className="flex items-center">
                  <span className="px-5 font-display text-3xl font-semibold leading-[1.2] tracking-[-0.03em] text-ink-soft sm:text-4xl lg:text-5xl">
                    {t}
                  </span>
                  <span className="h-2 w-2 shrink-0 rounded-full bg-electric" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
