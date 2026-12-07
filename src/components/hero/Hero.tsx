"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Users } from "lucide-react";
import { MagneticButton } from "@/components/shared/MagneticButton";
import { engineState, gsap, SplitText } from "@/lib/motion";

// three.js only ever runs in the browser, and only after first paint
const EngineCanvas = dynamic(() => import("./engine/EngineCanvas"), { ssr: false });

const STATS = ["6 Engineers", "Custom Software", "Web · Mobile · Data"];

/** Phones and tablets: small screen or touch-first input. */
const LIGHT_QUERY = "(max-width: 1023px), (pointer: coarse)";

export function Hero() {
  const trackRef = useRef<HTMLElement>(null);
  const [engineOn, setEngineOn] = useState(false);

  // Desktop starts the engine right after first paint. Phones wait until the
  // page has loaded and the main thread is idle, so three.js never competes
  // with the headline, fonts and hydration for a mobile CPU and network.
  useEffect(() => {
    const start = () => setEngineOn(true);
    // keep the CSS fallback glow hidden while the engine is on its way;
    // EngineCanvas clears this if WebGL turns out to be unavailable
    document.documentElement.dataset.engine ??= "pending";
    if (!window.matchMedia(LIGHT_QUERY).matches) {
      const raf = requestAnimationFrame(start);
      return () => cancelAnimationFrame(raf);
    }
    let idle = 0;
    let timer = 0;
    const schedule = () => {
      if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(start, { timeout: 2500 });
      else timer = window.setTimeout(start, 1200);
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    return () => {
      window.removeEventListener("load", schedule);
      if (idle) window.cancelIdleCallback(idle);
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const q = gsap.utils.selector(track);
      const caption = q("[data-caption]")[0] as HTMLElement | undefined;
      const split = caption ? SplitText.create(caption, { type: "words", mask: "words" }) : null;

      engineState.phase = 0;
      engineState.fade = 1;

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: track,
          start: "top top",
          end: "bottom bottom",
          scrub: 1,
        },
      });

      // 0 → 1: the copy lifts away while the network collapses into the eX mark
      tl.to(q("[data-cue]"), { autoAlpha: 0, duration: 0.05 }, 0.02)
        .to(
          q("[data-s0]"),
          { yPercent: -40, autoAlpha: 0, filter: "blur(10px)", stagger: 0.012, duration: 0.14, ease: "power2.in" },
          0.08
        )
        .to(engineState, { phase: 1, duration: 0.16, ease: "power1.inOut" }, 0.1)
        .set(q("[data-scene='1']"), { autoAlpha: 1 }, 0.22);
      if (split) {
        tl.from(split.words, { yPercent: 110, stagger: 0.012, duration: 0.09, ease: "power3.out" }, 0.22).to(
          split.words,
          { yPercent: -110, stagger: 0.008, duration: 0.06, ease: "power2.in" },
          0.38
        );
      }

      // 1 → 2: the mark breaks down into a blueprint floor; the facts rise over it
      tl.to(engineState, { phase: 2, duration: 0.16, ease: "power1.inOut" }, 0.4)
        .set(q("[data-scene='2']"), { autoAlpha: 1 }, 0.46)
        .from(q("[data-stat]"), { yPercent: 105, stagger: 0.03, duration: 0.08, ease: "power3.out" }, 0.46)
        .to(q("[data-stat]"), { yPercent: -105, stagger: 0.02, duration: 0.07, ease: "power2.in" }, 0.7)

        // 2 → 3: the grid disperses into the ambient field while the work rises over it
        // (Projects overlaps the last half-screen of this track; see .projects-overlap)
        .to(engineState, { phase: 3, fade: 0.6, duration: 0.16, ease: "power1.inOut" }, 0.72)
        .set({}, {}, 1);

      return () => {
        split?.revert();
        engineState.phase = 0;
        engineState.fade = 1;
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section ref={trackRef} id="home" className="hero-track relative">
      {engineOn && <EngineCanvas />}

      {/* Shown only when WebGL is unavailable (html lacks data-engine) */}
      <div className="engine-fallback pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute left-[62%] top-[30%] h-[460px] w-[460px] -translate-x-1/2 rounded-full bg-electric/14 blur-[120px]" />
        <div className="absolute right-[8%] top-[12%] h-[300px] w-[300px] rounded-full bg-violet/12 blur-[110px]" />
      </div>

      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* Scene 0 — the pitch */}
        <div className="mx-auto flex h-full max-w-7xl items-center px-5 pt-20 sm:px-8">
          <div className="flex max-w-2xl flex-col items-start text-left">
            <div data-s0>
              <span
                className="fade-up inline-flex items-center gap-2.5 rounded-full border border-hairline bg-[rgb(var(--c-tint)/0.03)] px-4 py-1.5 font-mono text-[0.68rem] uppercase tracking-[0.22em] text-ink-soft backdrop-blur-sm"
                style={{ animationDelay: "0.05s" }}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-cyan animate-pulse-dot" />
                Software Solutions · Digital Engineering
              </span>
            </div>

            <div data-s0>
              <h1
                className="fade-up mt-7 font-display text-[2.9rem] font-semibold leading-[0.98] tracking-[-0.03em] text-ink sm:text-7xl lg:text-[5.6rem] lg:leading-[0.94]"
                style={{ animationDelay: "0.14s" }}
              >
                Elevate Ideas.
                <br />
                <span className="text-gradient-electric">Engineer Possibilities.</span>
              </h1>
            </div>

            <div data-s0>
              <p
                className="fade-up mt-7 max-w-xl text-pretty text-base leading-relaxed text-ink-soft sm:text-lg"
                style={{ animationDelay: "0.24s" }}
              >
                Elvexify builds modern digital solutions that turn complex business
                challenges into scalable, intelligent, and meaningful software
                experiences.
              </p>
            </div>

            <div data-s0>
              <div
                className="fade-up mt-9 flex flex-col gap-3 sm:flex-row sm:items-center"
                style={{ animationDelay: "0.34s" }}
              >
                <MagneticButton href="#projects" variant="primary">
                  Explore Our Work
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </MagneticButton>
                <MagneticButton href="#team" variant="outline">
                  <Users className="h-4 w-4" />
                  Meet The Team
                </MagneticButton>
              </div>
            </div>

            <div data-s0>
              <div
                className="fade-up mt-12 flex flex-wrap items-center gap-x-8 gap-y-4 font-mono text-xs uppercase tracking-widest text-muted"
                style={{ animationDelay: "0.44s" }}
              >
                {STATS.map((s, i) => (
                  <span key={s} className="contents">
                    {i > 0 && <span className="h-3 w-px bg-hairline" />}
                    <span>{s}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Scene 1 — the mark. Particles form the eX; the line sits beneath it. */}
        <div
          data-scene="1"
          aria-hidden
          className="engine-scene pointer-events-none absolute inset-x-0 bottom-[11vh] flex-col items-center px-6 text-center"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo/elvexify-icon.webp"
            alt=""
            loading="lazy"
            className="engine-fallback-mark mx-auto mb-10 w-[min(46vw,320px)]"
          />
          <p
            data-caption
            className="mx-auto max-w-4xl font-display text-[2rem] font-semibold leading-[1.02] tracking-[-0.03em] text-ink sm:text-5xl lg:text-[4.2rem]"
          >
            We engineer solutions, not just software.
          </p>
        </div>

        {/* Scene 2 — the blueprint. Facts stand on the grid floor. */}
        <div
          data-scene="2"
          aria-hidden
          className="engine-scene pointer-events-none absolute inset-0 flex-col items-center justify-center gap-1 px-5 pb-[18vh] text-center"
        >
          {STATS.map((s) => (
            <div key={s} className="overflow-hidden pb-[0.08em]">
              <div
                data-stat
                className="whitespace-nowrap font-display text-[clamp(1.9rem,8.4vw,6rem)] font-semibold leading-[1] tracking-[-0.035em] text-ink"
              >
                {s}
              </div>
            </div>
          ))}
        </div>

        {/* scroll cue */}
        <div
          data-cue
          className="fade-in pointer-events-none absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 lg:flex"
          style={{ animationDelay: "1.2s" }}
        >
          <span className="font-mono text-[0.6rem] uppercase tracking-[0.3em] text-muted">scroll</span>
          <span className="scroll-cue-line h-10 w-px bg-gradient-to-b from-electric to-transparent" />
        </div>
      </div>
    </section>
  );
}
