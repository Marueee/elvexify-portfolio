"use client";

import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { gsap, SplitText } from "@/lib/motion";
import { PROJECTS, SETTINGS, type Project, type Screen } from "@/data/projects";
import { TEAM } from "@/data/team";
import { cn } from "@/lib/cn";
import { prefersReducedMotion } from "@/lib/motion";
import {
  bringIntoView,
  createPreview,
  EXIT_PROPS,
  moveMarker,
  peekStrip,
  playEntrance,
  playExit,
  prefetchScreens,
} from "./workMotion";

const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric";

const GROUPS = SETTINGS.map((s) => ({
  ...s,
  projects: PROJECTS.filter((p) => p.setting === s.id),
}));

/** Projects in the order the index reads: place by place. */
const ORDER = GROUPS.flatMap((g) => g.projects);

const FIRST_ID = ORDER[0]?.id ?? PROJECTS[0].id;

function ownerOf(p: Project) {
  return TEAM.find((m) => m.id === p.owner);
}

function domainOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/** The result sentence, with the metric set in display type where it belongs. */
function ResultText({ p }: { p: Project }) {
  const parts = p.resultText.split("{{metric}}");
  return (
    <>
      {parts.map((part, i) => (
        <Fragment key={i}>
          {part}
          {i < parts.length - 1 && (
            <>
              {/* the visible figure counts up on entrance; readers get the value as written */}
              <span data-metric aria-hidden className="font-display font-semibold tabular-nums">
                {p.metricValue}
              </span>
              <span className="sr-only">{p.metricValue}</span>
            </>
          )}
        </Fragment>
      ))}
    </>
  );
}

/** The scan line that powers a screen on (see workMotion). Invisible until it runs. */
function Scan() {
  return <span data-scan aria-hidden className="work-scan" />;
}

/** Phone shots are shown at native width (the 270px ones step down a little). */
function phoneWidth(s: Screen) {
  return s.w > 231 ? 220 : s.w;
}

function Screens({ p }: { p: Project }) {
  const { screens } = p;
  if (screens.length === 0) return null;
  const kind = screens[0].kind;

  if (kind === "phone") {
    return (
      <div
        tabIndex={0}
        role="group"
        aria-label={`${p.name} screens`}
        className={cn(
          "-mx-1 flex snap-x snap-mandatory items-end gap-4 overflow-x-auto px-1 py-1 lg:overflow-visible",
          FOCUS
        )}
      >
        {screens.map((s) => {
          const w = phoneWidth(s);
          const h = Math.round((s.h * w) / s.w);
          return (
            <div
              key={s.src}
              data-screen
              className="relative shrink-0 snap-start overflow-hidden rounded-[20px] border border-hairline bg-surface"
              style={{ width: w + 2 }}
            >
              <Image
                src={s.src}
                alt={s.alt}
                width={w}
                height={h}
                sizes={`${w}px`}
                quality={95}
                loading="lazy"
                unoptimized
                className="block h-auto w-full"
              />
              <Scan />
            </div>
          );
        })}
      </div>
    );
  }

  if (kind === "mockup") {
    const s = screens[0];
    return (
      <div data-screen className="relative w-full overflow-hidden" style={{ maxWidth: s.w }}>
        <Image
          src={s.src}
          alt={s.alt}
          width={s.w}
          height={s.h}
          sizes={`(min-width: 1024px) ${s.w}px, 100vw`}
          quality={95}
          loading="lazy"
          unoptimized
          className="block h-auto w-full"
        />
        <Scan />
      </div>
    );
  }

  const pair = screens.length > 1;
  return (
    <div className={cn("grid items-end gap-4", pair && "sm:grid-cols-2")}>
      {screens.map((s) => (
        <div
          key={s.src}
          data-screen
          className="relative w-full overflow-hidden rounded-lg border border-hairline bg-surface"
          style={{ maxWidth: s.w + 2 }}
        >
          <Image
            src={s.src}
            alt={s.alt}
            width={s.w}
            height={s.h}
            sizes={pair ? "(min-width: 1024px) 440px, (min-width: 640px) 45vw, 100vw" : `(min-width: 1024px) ${s.w}px, 100vw`}
            quality={95}
            loading="lazy"
            unoptimized
            className="block h-auto w-full"
          />
          <Scan />
        </div>
      ))}
    </div>
  );
}

/** The small square crop of a screenshot (see scripts/optimize-images.cjs). */
const thumbOf = (src: string) => src.replace(/\.webp$/, "-thumb.webp");

/** A crop of the project's own first screen: its face in the index, strip and Next control. */
function Thumb({ p, size, round = false }: { p: Project; size: number; round?: boolean }) {
  const s = p.screens[0];
  return (
    <span
      className={cn(
        "relative block shrink-0 overflow-hidden border border-hairline bg-surface",
        round ? "rounded-full" : "rounded-lg"
      )}
      style={{ width: size, height: size }}
    >
      {s && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={thumbOf(s.src)}
          alt=""
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
          style={{ objectPosition: s.kind === "phone" ? "50% 38%" : "0% 0%" }}
        />
      )}
    </span>
  );
}

/** The way on to the next system: big enough to say there is more to see. */
function NextUp({ next, pos, onPick }: { next: Project; pos: number; onPick: (id: string) => void }) {
  return (
    <button
      type="button"
      data-entry-actions
      onClick={() => onPick(next.id)}
      onPointerEnter={() => prefetchScreens(next.screens.map((s) => s.src))}
      className={cn(
        "work-next group/next mt-16 flex w-full items-center justify-between gap-5 border-t border-hairline pt-8 text-left sm:gap-8",
        FOCUS
      )}
    >
      <span className="min-w-0">
        <span className="block text-sm text-muted">
          Next system · {pos} of {ORDER.length}
        </span>
        <span className="mt-3 flex items-center gap-3 sm:gap-4">
          <Thumb p={next} size={44} />
          <span className="work-next-name min-w-0 truncate font-display text-[2rem] font-semibold leading-none tracking-[-0.03em] text-ink sm:text-5xl">
            {next.name}
          </span>
        </span>
        {/* sm:text-[1rem], not sm:text-base: "base" is also a colour token here */}
        <span className="mt-3 block text-sm text-ink-soft sm:text-[1rem]">{next.whereItRuns}</span>
      </span>
      <span className="work-next-arrow grid h-12 w-12 shrink-0 place-items-center rounded-full border border-hairline text-ink sm:h-16 sm:w-16">
        <ArrowRight className="h-5 w-5" aria-hidden />
      </span>
    </button>
  );
}

function Entry({
  p,
  hidden,
  onPick,
}: {
  p: Project;
  hidden: boolean;
  onPick: (id: string) => void;
}) {
  const owner = ownerOf(p);
  const i = ORDER.findIndex((q) => q.id === p.id);
  const next = ORDER[(i + 1) % ORDER.length];
  const link = cn("work-link inline-flex items-center gap-1 text-sm font-medium hover:underline focus-visible:underline underline-offset-4", FOCUS);
  return (
    <article id={`project-${p.id}`} data-owner={p.owner} hidden={hidden} className="scroll-mt-28">
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <div className="flex items-center gap-3">
          {p.logoUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img data-entry-logo src={p.logoUrl} alt="" loading="lazy" className="h-7 w-auto object-contain" />
          )}
          <h4 data-entry-name className="font-display text-3xl font-semibold tracking-[-0.02em] text-ink">
            {p.name}
          </h4>
        </div>
        {owner && (
          <p data-entry-owner className="text-sm text-muted">
            by {owner.short}
          </p>
        )}
      </header>

      <p data-entry-where className="mt-2 text-base text-ink-soft">
        {p.whereItRuns}
      </p>

      <div className="mt-6 flex max-w-[62ch] flex-col gap-3 text-base leading-relaxed">
        <p data-entry-copy className="text-ink-soft">
          {p.problem}
        </p>
        <p data-entry-copy className="text-ink-soft">
          {p.solution}
        </p>
        <p data-entry-copy className="text-ink">
          <ResultText p={p} />
        </p>
      </div>

      <p data-entry-copy className="mt-5 max-w-[62ch] text-sm text-muted">
        {p.technologies.join(", ")}
      </p>

      <div className="mt-7">
        <Screens p={p} />
      </div>

      <div data-entry-actions className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2">
        <a
          href="#contact"
          onClick={() => window.dispatchEvent(new CustomEvent("brief:prefill", { detail: p.filterCategory }))}
          className={link}
        >
          Build something similar
        </a>
        {p.liveUrl && (
          <span className="inline-flex items-center gap-2">
            <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className={link}>
              Visit the live site
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </a>
            <span className="text-sm text-muted">{domainOf(p.liveUrl)}</span>
          </span>
        )}
      </div>

      <NextUp next={next} pos={((i + 1) % ORDER.length) + 1} onPick={onPick} />
    </article>
  );
}

const entryEl = (id: string) => document.getElementById(`project-${id}`);

export function Projects() {
  const sectionRef = useRef<HTMLElement>(null);
  const columnRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const markerRef = useRef<HTMLSpanElement>(null);

  /** activeId: what the index points at. shownId: the project on screen (lags during the handover). */
  const [activeId, setActiveId] = useState(FIRST_ID);
  const [shownId, setShownId] = useState(FIRST_ID);

  const shownRef = useRef(FIRST_ID);
  const wantedRef = useRef(FIRST_ID);
  const exitRef = useRef<gsap.core.Tween | null>(null);
  const enterRef = useRef<gsap.Context | null>(null);
  const markerMoved = useRef(false);

  // The headline's words rise into place once
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const title = section.querySelector<HTMLElement>("[data-work-title]");
      if (!title) return;
      const split = SplitText.create(title, { type: "words", mask: "words" });
      const tween = gsap.from(split.words, {
        yPercent: 120,
        rotate: 4,
        stagger: 0.08,
        ease: "power3.out",
        duration: 0.8,
        scrollTrigger: { trigger: title, start: "top 88%", once: true },
      });
      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
        split.revert();
      };
    });
    return () => mm.revert();
  }, []);

  // The first project boots as the column scrolls into view
  useEffect(() => {
    const col = columnRef.current;
    const el = entryEl(shownRef.current);
    if (!col || !el || col.getBoundingClientRect().top < window.innerHeight * 0.8) return;
    enterRef.current = playEntrance(el, col);
    return () => {
      enterRef.current?.revert();
      enterRef.current = null;
    };
  }, []);

  // Each handover: the incoming project comes online (before paint, so it never flashes in full)
  useLayoutEffect(() => {
    const prev = shownRef.current;
    if (prev === shownId) return;
    shownRef.current = shownId;
    const prevEl = entryEl(prev);
    if (prevEl) gsap.set(prevEl, { clearProps: EXIT_PROPS });
    const el = entryEl(shownId);
    if (!el) return;
    enterRef.current?.revert();
    enterRef.current = playEntrance(el);
  }, [shownId]);

  useEffect(() => () => enterRef.current?.revert(), []);

  // The locator follows the chosen project, and re-seats itself when the layout moves
  const seatMarker = useCallback((animate: boolean) => {
    const rail = railRef.current;
    const marker = markerRef.current;
    const btn = rail?.querySelector<HTMLElement>(`[data-pick="${wantedRef.current}"]`);
    if (!rail || !marker || !btn) return;
    moveMarker(marker, rail, btn, animate);
    rail.dataset.ready = ""; // the locator now stands in for the per-button borders
  }, []);

  useLayoutEffect(() => {
    seatMarker(markerMoved.current);
    markerMoved.current = true;
  }, [activeId, seatMarker]);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const ro = new ResizeObserver(() => seatMarker(false));
    ro.observe(rail);
    return () => ro.disconnect();
  }, [seatMarker]);

  /** Hand over to another project: the shown one powers down, then the chosen one boots. */
  const select = useCallback((id: string) => {
    wantedRef.current = id;
    setActiveId(id);
    if (exitRef.current?.isActive()) return; // the running exit lands on the latest choice
    const current = entryEl(shownRef.current);
    if (id === shownRef.current || !current) return;
    enterRef.current?.revert();
    enterRef.current = null;
    if (columnRef.current) bringIntoView(columnRef.current);
    exitRef.current = playExit(current, () => {
      const next = wantedRef.current;
      if (next !== shownRef.current) {
        flushSync(() => setShownId(next));
      } else {
        // changed their mind mid-exit: bring the same project back online
        gsap.set(current, { clearProps: EXIT_PROPS });
        enterRef.current = playEntrance(current);
      }
    });
  }, []);

  // Links from Services and Team (see jumpToProject) open the project at once, so it can be measured
  useEffect(() => {
    const onSelect = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      if (!PROJECTS.some((p) => p.id === id)) return;
      exitRef.current?.kill();
      exitRef.current = null;
      wantedRef.current = id;
      const current = entryEl(shownRef.current);
      if (current) gsap.set(current, { clearProps: EXIT_PROPS });
      flushSync(() => {
        setActiveId(id);
        setShownId(id);
      });
    };
    window.addEventListener("work:select", onSelect);
    return () => window.removeEventListener("work:select", onSelect);
  }, []);

  // Hover peek (fine pointers only): the row's first screen trails the cursor beside the index
  const previewRef = useRef<HTMLDivElement>(null);
  const previewImgRef = useRef<HTMLImageElement>(null);
  const preview = useRef<ReturnType<typeof createPreview> | null>(null);
  useEffect(() => {
    const rail = railRef.current;
    const card = previewRef.current;
    const img = previewImgRef.current;
    const col = columnRef.current;
    if (!rail || !card || !img || !col || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const pv = createPreview(rail, card, img, col);
    preview.current = pv;
    const leave = () => pv.hide();
    rail.addEventListener("pointerleave", leave);
    return () => {
      rail.removeEventListener("pointerleave", leave);
      pv.destroy();
      preview.current = null;
    };
  }, []);

  const peek = (p: Project, e: React.PointerEvent) => {
    prefetchScreens(p.screens.map((s) => s.src));
    if (p.id === wantedRef.current || !p.screens[0]) preview.current?.hide();
    else preview.current?.show({ name: p.name, screen: p.screens[0] }, e);
  };

  // The index is taller than short screens: let it stick by its bottom edge instead of running off
  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const fit = () => {
      rail.style.top = `${Math.min(112, window.innerHeight - rail.offsetHeight - 32)}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(rail);
    window.addEventListener("resize", fit);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, []);

  // Small screens: the strip keeps the chosen chip in view, and nudges once to show it scrolls
  const stripRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const strip = stripRef.current;
    return strip ? (peekStrip(strip) ?? undefined) : undefined;
  }, []);
  useEffect(() => {
    const strip = stripRef.current;
    const chip = strip?.querySelector<HTMLElement>(`[data-chip="${activeId}"]`);
    if (!strip || !chip || strip.offsetParent === null) return;
    const left = chip.offsetLeft - (strip.clientWidth - chip.offsetWidth) / 2;
    strip.scrollTo({ left: Math.max(0, left), behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, [activeId]);

  const pick = useCallback(
    (id: string) => {
      preview.current?.hide();
      select(id);
    },
    [select]
  );

  const activePlace = PROJECTS.find((p) => p.id === activeId)?.setting;

  return (
    <section
      ref={sectionRef}
      id="projects"
      data-section="projects"
      className="projects-overlap relative z-10 scroll-mt-20 pb-20 pt-24 sm:pb-24 sm:pt-28 lg:pb-28 lg:pt-36"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <h2
          data-work-title
          className="max-w-4xl text-balance font-display text-[3rem] font-semibold leading-[0.95] tracking-[-0.035em] text-ink lg:text-[4.5rem]"
        >
          Where our work runs.
        </h2>
        <p className="mt-6 max-w-[60ch] text-pretty text-base leading-relaxed text-ink-soft sm:text-lg">
          Seven systems in use on farms, in fish ponds, on pilgrims&apos; wrists, across campuses and in one home
          bakery. Each has a named engineer and a result we measured.
        </p>

        <div className="mt-10 grid gap-10 lg:mt-20 lg:grid-cols-12 lg:gap-x-12">
          {/* The places: choose where to look (large screens) */}
          <div className="hidden min-w-0 lg:col-span-4 lg:block xl:col-span-3">
            <div ref={railRef} className="work-rail relative flex flex-col gap-7 lg:sticky lg:top-28">
              <span ref={markerRef} aria-hidden className="work-marker" />
              <div ref={previewRef} aria-hidden className="work-preview">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img ref={previewImgRef} src={ORDER[1]?.screens[0]?.src} alt="" loading="lazy" className="block w-full" />
                <span className="flex flex-col gap-0.5 border-t border-hairline px-3 py-2.5">
                  <span data-preview-name className="truncate font-display text-sm font-semibold text-ink">
                    {ORDER[1]?.name}
                  </span>
                  <span className="work-link inline-flex shrink-0 items-center gap-1 text-xs font-medium">
                    Click to open
                    <ArrowRight className="h-3 w-3" aria-hidden />
                  </span>
                </span>
              </div>
              {GROUPS.map((g, gi) => {
                const titleId = `group-${g.id}-title`;
                const here = g.id === activePlace;
                return (
                  <section
                    key={g.id}
                    aria-labelledby={titleId}
                    className={cn(gi > 0 && "border-t border-hairline pt-7")}
                  >
                    <h3
                      id={titleId}
                      className={cn(
                        "text-balance font-display text-[2rem] font-semibold leading-[1.02] tracking-[-0.03em] transition-colors duration-500",
                        here ? "text-ink" : "text-muted"
                      )}
                    >
                      {g.title}
                    </h3>
                    <p className="mt-2 max-w-[30ch] text-sm text-muted">{g.blurb}</p>
                    <nav aria-label={`Projects in ${g.title}`} className="-mx-3 mt-3">
                      <ul className="flex flex-col gap-0.5">
                        {g.projects.map((p) => {
                          const on = p.id === activeId;
                          return (
                            <li key={p.id}>
                              <button
                                type="button"
                                data-pick={p.id}
                                data-place={g.id}
                                onClick={() => pick(p.id)}
                                onPointerEnter={(e) => peek(p, e)}
                                onFocus={() => prefetchScreens(p.screens.map((s) => s.src))}
                                aria-pressed={on}
                                className={cn(
                                  "work-pick group/pick relative z-[1] flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left",
                                  FOCUS
                                )}
                              >
                                <Thumb p={p} size={36} />
                                <span
                                  className={cn(
                                    "min-w-0 flex-1 truncate text-[15px] font-medium transition-colors duration-300",
                                    on ? "text-ink" : "text-ink-soft group-hover/pick:text-ink"
                                  )}
                                >
                                  {p.name}
                                </span>
                                <span className="grid shrink-0 justify-items-end">
                                  <span className="work-pick-metric col-start-1 row-start-1 font-display text-sm font-semibold tabular-nums">
                                    {p.metricValue}
                                  </span>
                                  <ArrowRight
                                    className="work-pick-arrow col-start-1 row-start-1 h-4 w-4 self-center"
                                    aria-hidden
                                  />
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </nav>
                  </section>
                );
              })}
            </div>
          </div>

          {/* The selected system, told in full */}
          <div ref={columnRef} className="min-w-0 lg:col-span-8 lg:min-h-[60rem] xl:col-span-9">
            {/* Small screens: every project in one swipeable strip that stays in reach */}
            <div
              data-work-strip
              className="sticky top-16 z-20 -mx-5 mb-8 border-y border-hairline bg-base sm:top-[72px] sm:-mx-8 lg:hidden"
            >
              <div
                ref={stripRef}
                role="group"
                aria-label="Choose a project"
                className="work-strip flex items-center gap-2 overflow-x-auto px-5 py-3 sm:px-8"
              >
                {GROUPS.map((g) => (
                  <Fragment key={g.id}>
                    <span className="shrink-0 whitespace-nowrap px-1 text-xs text-muted first:pl-0">{g.title}</span>
                    {g.projects.map((p) => {
                      const on = p.id === activeId;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          data-chip={p.id}
                          onClick={() => pick(p.id)}
                          aria-pressed={on}
                          className={cn(
                            "inline-flex shrink-0 items-center gap-2 rounded-full border py-1 pl-1 pr-3.5 text-sm font-medium transition-colors duration-300",
                            on
                              ? "border-electric bg-electric text-white"
                              : "border-hairline bg-surface text-ink-soft active:bg-surface-2",
                            FOCUS
                          )}
                        >
                          <Thumb p={p} size={28} round />
                          {p.name}
                        </button>
                      );
                    })}
                  </Fragment>
                ))}
              </div>
            </div>

            <div className="work-entries">
              {PROJECTS.map((p) => (
                <Entry key={p.id} p={p} hidden={p.id !== shownId} onPick={pick} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
