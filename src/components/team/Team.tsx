"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowDownRight } from "lucide-react";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { ProjectLink } from "@/components/shared/ProjectLink";
import { TEAM, type TeamMember } from "@/data/team";
import { PROJECTS } from "@/data/projects";
import { EASE_OUT, gsap, prefersReducedMotion, SplitText } from "@/lib/motion";

const PRINCIPLES = ["Discovery-led", "Engineering-first", "Outcome-focused"];
const IDLE_WORD = "Six engineers.";
const MID = (TEAM.length - 1) / 2;

const isWide = () => window.matchMedia("(min-width: 1024px)").matches;

/**
 * The team stands together on one stage, like a team photo on the blueprint
 * floor. Pointing at someone (or swiping to them on a phone) brings them
 * forward: the others step aside and grey out, their name sets behind them,
 * and what they do and own opens underneath.
 */
export function Team() {
  const [active, setActive] = useState<string | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLUListElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);
  const wordsRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const charsRef = useRef<Map<string, Element[]>>(new Map());
  const shownWord = useRef<string>("idle");
  const entered = useRef(false);

  const member = TEAM.find((m) => m.id === active) ?? null;

  // ---- one-time: split the background names, play the entrance ----
  useEffect(() => {
    const stage = stageRef.current;
    const words = wordsRef.current;
    if (!stage || !words) return;
    const q = gsap.utils.selector(stage);
    const reduce = prefersReducedMotion();
    const chars = charsRef.current;
    let teardown = () => {};

    const setUp = () => {
      const splits = gsap.utils.toArray<HTMLElement>("[data-word]", words).map((el) => {
        const split = SplitText.create(el, { type: "chars,lines", mask: "lines" });
        chars.set(el.dataset.word!, split.chars);
        if (el.dataset.word !== "idle") gsap.set(split.chars, { yPercent: 110 });
        return split;
      });
      words.dataset.ready = ""; // from here on the split letters do the hiding

      const ctx = gsap.context(() => {
        if (reduce) {
          entered.current = true;
          return;
        }
        // reached before the scripts were: leave everyone standing where they are
        if (stage.getBoundingClientRect().top < window.innerHeight * 0.78) {
          entered.current = true;
          return;
        }
        const wide = isWide(); // phones skip the filters: six blurred portraits drop frames
        gsap.set(q("[data-fig-img]"), { yPercent: 78, ...(wide && { filter: "blur(10px)" }) });
        gsap.set(q("[data-horizon]"), { scaleX: 0 });
        gsap.set(q("[data-tag]"), { autoAlpha: 0, y: 10 });
        gsap.set(q("[data-floor]"), { autoAlpha: 0 });
        gsap.set(charsRef.current.get("idle") ?? [], { yPercent: 110 });

        // order of arrival: from the middle of the line outward
        const order = TEAM.map((_, i) => i).sort((a, b) => Math.abs(a - MID) - Math.abs(b - MID));
        const imgs = q("[data-fig-img]");
        const tags = q("[data-tag]");

        gsap
          .timeline({
            scrollTrigger: { trigger: stage, start: "top 78%", once: true },
            onComplete: () => {
              entered.current = true;
            },
          })
          .to(q("[data-horizon]"), { scaleX: 1, duration: 1.1, ease: "expo.inOut" }, 0)
          .to(q("[data-floor]"), { autoAlpha: 1, duration: 1.2, ease: "power1.out" }, 0.35)
          .to(charsRef.current.get("idle") ?? [], { yPercent: 0, duration: 1, stagger: 0.025, ease: EASE_OUT }, 0.3)
          .to(
            order.map((i) => imgs[i]),
            { yPercent: 0, ...(wide && { filter: "blur(0px)" }), duration: 1.4, stagger: 0.11, ease: EASE_OUT },
            0.45
          )
          .to(order.map((i) => tags[i]), { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.08, ease: EASE_OUT }, 1.0)
          // one pass of light across the line as everyone arrives
          .fromTo(
            q("[data-sweep]"),
            { xPercent: -120, autoAlpha: 1 },
            { xPercent: 120, duration: 1.6, ease: "power2.inOut" },
            0.9
          )
          .set(q("[data-sweep]"), { autoAlpha: 0 });
      }, stage);

      teardown = () => {
        ctx.revert();
        splits.forEach((s) => s.revert());
        chars.clear();
        delete words.dataset.ready;
      };
    };

    // splitting seven names and posing six people is work the first paint
    // shouldn't wait for: do it when the stage is about a screen away
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        setUp();
      },
      { rootMargin: "100% 0px" }
    );
    io.observe(stage);

    return () => {
      io.disconnect();
      teardown();
    };
  }, []);

  // ---- pointer parallax: nearer figures drift more than the name behind them ----
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || prefersReducedMotion() || !window.matchMedia("(pointer: fine)").matches) return;
    const pars = gsap.utils.toArray<HTMLElement>("[data-par]", stage);
    const movers = pars.map((el, i) => ({
      x: gsap.quickTo(el, "x", { duration: 0.9, ease: "power3.out" }),
      depth: 14 - Math.abs(i - MID) * 3,
    }));
    const wordX = gsap.quickTo(wordsRef.current, "x", { duration: 1.1, ease: "power3.out" });
    const onMove = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      const t = (e.clientX - r.left) / r.width - 0.5;
      movers.forEach((m) => m.x(t * m.depth));
      wordX(t * -22);
    };
    const onLeave = () => {
      movers.forEach((m) => m.x(0));
      wordX(0);
    };
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerleave", onLeave);
    return () => {
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  // ---- phones: whoever is centred in the swipe row is the one you meet ----
  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    let frame = 0;
    const pickCentred = () => {
      frame = 0;
      if (isWide()) return;
      const mid = row.getBoundingClientRect().left + row.clientWidth / 2;
      let best: string | null = null;
      let bestD = Infinity;
      row.querySelectorAll<HTMLElement>("[data-member]").forEach((li) => {
        const r = li.getBoundingClientRect();
        const d = Math.abs(r.left + r.width / 2 - mid);
        if (d < bestD) {
          bestD = d;
          best = li.dataset.member!;
        }
      });
      if (best) setActive(best);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(pickCentred);
    };
    row.addEventListener("scroll", onScroll, { passive: true });
    frame = requestAnimationFrame(pickCentred);
    return () => {
      row.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  // keep the light on whoever is open when the layout changes size
  useEffect(() => {
    const stage = stageRef.current;
    const spot = spotRef.current;
    if (!stage || !spot) return;
    let first = true; // observe() reports once at once; the glide above owns that moment
    const ro = new ResizeObserver(() => {
      if (first) {
        first = false;
        return;
      }
      const li = stage.querySelector<HTMLElement>(`[data-member="${active}"] [data-fig]`);
      if (!li) return;
      const r = li.getBoundingClientRect();
      gsap.set(spot, { x: r.left + r.width / 2 - stage.getBoundingClientRect().left - spot.offsetWidth / 2 });
    });
    ro.observe(stage);
    return () => ro.disconnect();
  }, [active]);

  // ---- someone steps forward ----
  useLayoutEffect(() => {
    const stage = stageRef.current;
    const row = rowRef.current;
    if (!stage || !row) return;
    const reduce = prefersReducedMotion();
    const wide = isWide();
    const figs = gsap.utils.toArray<HTMLElement>("[data-fig]", row);
    const idx = TEAM.findIndex((m) => m.id === active);
    const d = reduce ? 0 : 1;

    figs.forEach((fig, i) => {
      const on = i === idx;
      const dim = idx >= 0 && !on;
      // the others make room, not just fade
      const part = wide && idx >= 0 && !on ? Math.sign(i - idx) * (26 - Math.min(Math.abs(i - idx) - 1, 2) * 6) : 0;
      gsap.to(fig, {
        x: part,
        scale: on ? 1.06 : 1,
        ...(wide && { filter: dim ? "grayscale(1) brightness(0.72)" : "grayscale(0) brightness(1)" }),
        opacity: dim ? (wide ? 0.78 : 0.45) : 1,
        duration: 0.75 * d,
        ease: EASE_OUT,
        overwrite: "auto",
      });
      fig.style.zIndex = on ? "20" : String(10 - Math.round(Math.abs(i - MID) * 2));
    });

    // the light follows them
    const spot = spotRef.current;
    if (spot) {
      if (idx >= 0) {
        const fig = figs[idx].getBoundingClientRect();
        const s = stage.getBoundingClientRect();
        spot.dataset.accent = TEAM[idx].accent;
        gsap.to(spot, {
          x: fig.left + fig.width / 2 - s.left - spot.offsetWidth / 2,
          autoAlpha: 1,
          duration: 0.9 * d,
          ease: EASE_OUT,
          overwrite: "auto",
        });
      } else {
        gsap.to(spot, { autoAlpha: 0, duration: 0.4 * d, overwrite: "auto" });
      }
    }

    // their name sets in behind the line, letter by letter
    const next = active ?? "idle";
    const prev = shownWord.current;
    if (next !== prev && entered.current) {
      const out = charsRef.current.get(prev) ?? [];
      const inn = charsRef.current.get(next) ?? [];
      gsap.to(out, { yPercent: -110, duration: 0.45 * d, stagger: 0.012 * d, ease: "power3.in", overwrite: true });
      gsap.fromTo(
        inn,
        { yPercent: 110 },
        { yPercent: 0, duration: 0.9 * d, stagger: 0.022 * d, delay: 0.12 * d, ease: EASE_OUT, overwrite: true }
      );
      shownWord.current = next;
    }

    // the details underneath rise line by line
    const panel = panelRef.current;
    if (panel && !reduce) {
      gsap.fromTo(
        panel.querySelectorAll("[data-line]"),
        { y: 14, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.6, stagger: 0.05, ease: EASE_OUT, overwrite: true }
      );
    }
  }, [active]);

  const choose = useCallback((id: string, e?: React.MouseEvent) => {
    if (!isWide()) {
      // phones: bring them to the middle; the scroll picks them
      (e?.currentTarget.closest("[data-member]") as HTMLElement | null)?.scrollIntoView({
        behavior: prefersReducedMotion() ? "auto" : "smooth",
        inline: "center",
        block: "nearest",
      });
      return;
    }
    setActive(id);
  }, []);

  return (
    <Section id="team" label="team" className="overflow-hidden">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <SectionHeading
          title="The people behind the work."
          description="Six engineers. Each one owns real projects, so you can follow any of them straight to their work."
        />
        <p className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-ink">
          {PRINCIPLES.map((t) => (
            <span key={t} className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan" aria-hidden />
              {t}
            </span>
          ))}
        </p>
      </div>

      {/* ---- the stage ---- */}
      <div
        ref={stageRef}
        className="team-stage relative mt-10 pt-[clamp(1.9rem,6.6vw,4.25rem)] lg:mt-14"
      >
        {/* names set behind everyone */}
        <div
          ref={wordsRef}
          aria-hidden
          className="team-words pointer-events-none absolute inset-x-0 top-0 z-0 grid place-items-center"
        >
          {[["idle", IDLE_WORD, "idle"] as const, ...TEAM.map((m) => [m.id, m.short, m.accent] as const)].map(([key, text, accent]) => (
            <div
              key={key}
              data-word={key}
              data-accent={accent}
              className="team-word col-start-1 row-start-1 whitespace-nowrap font-display text-[clamp(2.4rem,11vw,6rem)] font-semibold leading-none tracking-[-0.04em]"
            >
              {text}
            </div>
          ))}
        </div>

        <div ref={spotRef} aria-hidden className="team-spot pointer-events-none absolute left-0 top-[24%] z-0" />

        <ul
          ref={rowRef}
          className="team-row relative z-[1] -mx-5 flex snap-x snap-mandatory overflow-x-auto px-[23vw] sm:-mx-8 sm:px-[31vw] lg:mx-0 lg:snap-none lg:justify-center lg:overflow-visible lg:px-0"
          aria-label="The team"
        >
          {TEAM.map((m) => (
            <li
              key={m.id}
              data-member={m.id}
              className="team-member relative -mx-[5vw] w-[64vw] shrink-0 snap-center sm:-mx-[4vw] sm:w-[46vw] lg:mx-[-8.18%] lg:w-[30.3%] lg:max-w-none"
            >
              <div data-fig className="relative origin-bottom will-change-transform">
                <div data-par>
                  <div className="team-fig relative aspect-[720/432]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      data-fig-img
                      src={m.cutout}
                      alt=""
                      width={720}
                      height={600}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-x-0 top-0 w-full select-none"
                      draggable={false}
                    />
                  </div>
                </div>
              </div>
              {/* the hit area is the person's own column, not their whole overlapping frame */}
              <button
                type="button"
                onPointerEnter={(e) => e.pointerType === "mouse" && isWide() && setActive(m.id)}
                onFocus={() => setActive(m.id)}
                onClick={(e) => choose(m.id, e)}
                aria-pressed={active === m.id}
                aria-label={`${m.name}, ${m.role}`}
                className="team-hit absolute inset-y-0 left-1/2 z-30 w-full -translate-x-1/2 rounded-2xl lg:w-[46%]"
              />
              <p
                data-tag
                aria-hidden
                className={`team-tag relative mt-4 text-center text-sm font-medium transition-colors duration-300 ${
                  active === m.id ? "text-ink" : "text-muted"
                }`}
              >
                {m.short}
              </p>
            </li>
          ))}
        </ul>

        {/* the horizon they stand on, and the blueprint floor beneath */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-[2.75rem] z-[2]">
          <div data-horizon className="team-horizon h-px w-full" />
          <div data-floor className="team-floor absolute inset-x-[-10%] top-0 h-28" />
          <div data-sweep className="team-sweep invisible absolute -top-[260px] left-0 h-[260px] w-full" />
        </div>
      </div>

      {/* ---- who you're looking at ---- */}
      <div ref={panelRef} aria-live="polite" className="team-panel mt-10 min-h-[15rem] border-t border-hairline pt-8 lg:mt-12">
        {member ? <Details m={member} /> : <Idle />}
      </div>
    </Section>
  );
}

function Idle() {
  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <p data-line className="font-display text-[1.75rem] font-semibold leading-tight tracking-[-0.02em] text-ink lg:col-span-6">
        <span className="hidden lg:inline">Point at anyone to meet them.</span>
        <span className="lg:hidden">Swipe along the line to meet them.</span>
      </p>
      <p data-line className="max-w-[52ch] text-pretty leading-relaxed text-ink-soft lg:col-span-6">
        Each person here is the named engineer on at least one system in our work. Open someone to see what they
        build with and jump to the projects they own.
      </p>
    </div>
  );
}

function Details({ m }: { m: TeamMember }) {
  const owned = PROJECTS.filter((p) => p.owner === m.id);
  return (
    <div className="grid gap-x-12 gap-y-6 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <h3 data-line className="font-display text-[1.75rem] font-semibold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[2rem]">
          {m.name}
        </h3>
        <p data-line className="team-role mt-2 font-medium" data-accent={m.accent}>
          {m.role}
        </p>
      </div>
      <p data-line className="max-w-[56ch] text-pretty leading-relaxed text-ink-soft lg:col-span-4">
        {m.specialty}
      </p>
      <div className="flex flex-col gap-5 lg:col-span-3">
        <div data-line>
          <p className="text-sm text-muted">Works with</p>
          <p className="mt-1.5 text-sm leading-relaxed text-ink">{m.interests.join(" · ")}</p>
        </div>
        {owned.length > 0 && (
          <div data-line>
            <p className="text-sm text-muted">Owns</p>
            <ul className="mt-2 flex flex-wrap gap-1.5" aria-label={`Projects owned by ${m.short}`}>
              {owned.map((p) => (
                <li key={p.id}>
                  <ProjectLink
                    id={p.id}
                    className="group inline-flex min-h-9 items-center gap-1 rounded-full border border-hairline px-3.5 py-1 text-sm text-ink transition-colors hover:border-electric/60 hover:bg-electric/10"
                  >
                    {p.name}
                    <ArrowDownRight
                      className="h-3.5 w-3.5 text-muted transition-[color,transform] duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-hover:text-electric-bright"
                      aria-hidden
                    />
                  </ProjectLink>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
