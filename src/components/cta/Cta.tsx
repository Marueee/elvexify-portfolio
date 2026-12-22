"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Mail } from "lucide-react";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/cn";
import { engineState, gsap, ScrollTrigger } from "@/lib/motion";

const NEXT_STEPS = ["Tell us the problem", "We scope it with you", "A named engineer leads the build"];

const NEEDS = ["Web app", "Mobile app", "AI & machine learning", "IoT & hardware", "Automation", "Dashboard & data"];

/** Project filter category → the matching need in the brief */
const PREFILL: Record<string, string> = {
  web: "Web app",
  mobile: "Mobile app",
  "ai-ml": "AI & machine learning",
  iot: "IoT & hardware",
};

/**
 * The closing frame. As it arrives, the ambient particle field regathers into
 * the eX mark behind the headline: the page ends where the hero began.
 */
export function Cta() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const toMark = () => gsap.to(engineState, { phase: 1, fade: 0.6, duration: 1.6, ease: "power2.inOut", overwrite: true });
      const toField = () => gsap.to(engineState, { phase: 3, fade: 0.6, duration: 1.2, ease: "power2.inOut", overwrite: true });
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top 55%",
        end: "bottom 30%",
        onEnter: toMark,
        onEnterBack: toMark,
        onLeave: toField,
        onLeaveBack: toField,
      });
      return () => st.kill();
    });
    return () => mm.revert();
  }, []);

  const [needs, setNeeds] = useState<string[]>([]);
  const [problem, setProblem] = useState("");

  // "Build something similar" on a project pre-selects what that project was
  useEffect(() => {
    const onPrefill = (e: Event) => {
      const need = PREFILL[(e as CustomEvent<string>).detail];
      if (need) setNeeds((n) => (n.includes(need) ? n : [...n, need]));
    };
    window.addEventListener("brief:prefill", onPrefill);
    return () => window.removeEventListener("brief:prefill", onPrefill);
  }, []);

  const toggle = (need: string) =>
    setNeeds((n) => (n.includes(need) ? n.filter((x) => x !== need) : [...n, need]));

  const subject = needs.length ? `Project brief: ${needs.join(", ")}` : "Project brief";
  const body = [
    needs.length ? `What we need: ${needs.join(", ")}` : "",
    problem.trim() ? `The problem:\n${problem.trim()}` : "The problem:\n",
  ]
    .filter(Boolean)
    .join("\n\n");
  const mailto = `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return (
    <section
      ref={ref}
      id="contact"
      data-section="contact"
      className="relative flex min-h-[100svh] scroll-mt-20 items-center py-20"
    >
      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        <div>
          <h2
            data-split
            className="font-display text-balance text-[2.6rem] font-semibold leading-[0.98] tracking-[-0.035em] text-ink sm:text-6xl lg:text-[4.6rem]"
          >
            Have a problem worth solving?
          </h2>
          <p className="mt-6 max-w-md text-pretty text-base leading-relaxed text-ink-soft sm:text-lg">
            Tell us what you&apos;re working on. We&apos;ll bring the engineering.
          </p>

          <ol className="mt-9 flex flex-col gap-4">
            {NEXT_STEPS.map((step, i) => (
              <li key={step} className="flex items-center gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-electric/50 text-sm font-medium text-electric-bright tabular-nums">
                  {i + 1}
                </span>
                <span className="text-base text-ink">{step}</span>
              </li>
            ))}
          </ol>

          <p className="mt-9 text-sm text-muted">
            Or write to us directly at{" "}
            <a
              href={`mailto:${SITE.email}`}
              className="text-ink-soft underline decoration-hairline underline-offset-[6px] transition-colors hover:text-ink hover:decoration-electric"
            >
              {SITE.email}
            </a>
          </p>
        </div>

        {/* The brief builder: two quick answers become a ready-to-send email */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            window.location.href = mailto;
          }}
          className="rounded-2xl border border-hairline bg-surface/90 p-5 shadow-[0_30px_80px_-40px_rgb(43_91_255/0.55)] sm:p-8 lg:bg-surface/75 lg:backdrop-blur-md"
        >
          <fieldset>
            <legend className="font-display text-xl font-semibold tracking-[-0.02em] text-ink">
              What do you need?
            </legend>
            <p className="mt-1 text-sm text-muted">Pick any that fit.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {NEEDS.map((need) => {
                const on = needs.includes(need);
                return (
                  <button
                    key={need}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(need)}
                    className={cn(
                      "inline-flex min-h-10 items-center gap-1.5 rounded-full border px-4 text-sm transition-[background-color,border-color,color] duration-300",
                      on
                        ? "border-electric bg-electric/15 text-ink"
                        : "border-hairline text-ink-soft hover:border-electric/50 hover:text-ink"
                    )}
                  >
                    {on && <Check className="h-3.5 w-3.5 text-electric-bright" aria-hidden />}
                    {need}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <label htmlFor="brief-problem" className="mt-7 block font-display text-xl font-semibold tracking-[-0.02em] text-ink">
            What problem should it solve?
          </label>
          <textarea
            id="brief-problem"
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
            rows={4}
            placeholder="e.g. Our team tracks field inspections on paper and reports take a week."
            className="mt-3 w-full resize-none rounded-xl border border-hairline bg-base/60 px-4 py-3 text-base text-ink placeholder:text-muted focus:border-electric/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-electric/40"
          />

          <button
            type="submit"
            className="group mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-electric px-6 py-3.5 text-base font-medium text-white shadow-[0_12px_30px_-12px_rgb(43_91_255/0.8)] transition-colors hover:bg-electric-bright"
          >
            <Mail className="h-4 w-4" aria-hidden />
            Send the brief
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
          </button>
          <p className="mt-3 text-center text-xs text-muted">Opens your email app with the brief filled in.</p>
        </form>
      </div>
    </section>
  );
}
