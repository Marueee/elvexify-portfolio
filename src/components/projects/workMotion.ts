"use client";

import { EASE_OUT, getLenis, gsap, prefersReducedMotion, ScrollTrigger, SplitText } from "@/lib/motion";

/*
 * Work section motion: choosing a project boots that system.
 * The locator travels to its place, the outgoing system powers down, and the
 * incoming one comes online: its name rises, the measured result reads in,
 * and each screen powers on under a scan line as it scrolls into view.
 */

const CLIP_OFF = "inset(0% 0% 100% 0%)";
const CLIP_ON = "inset(0% 0% 0% 0%)";

/** Resolve once every image has decoded, or after `ms`, whichever is first. */
function whenDecoded(imgs: HTMLImageElement[], ms: number) {
  const pending = imgs.filter((i) => !i.complete || i.naturalWidth === 0);
  if (pending.length === 0) return Promise.resolve();
  return Promise.race([
    Promise.all(pending.map((i) => i.decode().catch(() => undefined))),
    new Promise((r) => window.setTimeout(r, ms)),
  ]);
}

/**
 * The incoming project comes online. Content is visible by default; every
 * tween here starts from a hidden state, so a failed script never hides it.
 * `defer` holds the text sequence until that element scrolls into view.
 */
export function playEntrance(el: HTMLElement, defer?: Element | null): gsap.Context {
  return gsap.context(() => {
    if (prefersReducedMotion()) {
      gsap.from(el, { autoAlpha: 0, duration: 0.3, ease: "power1.out" });
      return;
    }

    const q = gsap.utils.selector(el);
    let alive = true;
    const tl = gsap.timeline({ defaults: { ease: EASE_OUT }, paused: !!defer });

    // Name: each letter rises out of its own mask
    const name = q("[data-entry-name]")[0] as HTMLElement | undefined;
    const split = name ? SplitText.create(name, { type: "words,chars", mask: "chars" }) : null;
    if (split) tl.from(split.chars, { yPercent: 115, duration: 0.85, stagger: 0.022 }, 0);
    tl.from(q("[data-entry-logo]"), { autoAlpha: 0, scale: 0.6, duration: 0.7 }, 0.05);
    tl.from(q("[data-entry-owner]"), { autoAlpha: 0, duration: 0.6, ease: "power1.out" }, 0.2);
    tl.from(q("[data-entry-where]"), { autoAlpha: 0, y: 10, duration: 0.8 }, 0.12);
    tl.from(q("[data-entry-copy]"), { autoAlpha: 0, y: 16, duration: 0.9, stagger: 0.07 }, 0.18);
    tl.from(q("[data-entry-actions]"), { autoAlpha: 0, y: 8, duration: 0.7 }, 0.5);

    // The measured result reads in from zero (small values like "<2s" stay put)
    const metric = q("[data-metric]")[0] as HTMLElement | undefined;
    const final = metric?.textContent ?? "";
    const m = final.match(/^(\D*)(\d+(?:\.\d+)?)(.*)$/);
    if (metric && m && parseFloat(m[2]) > 2) {
      const [, pre, num, post] = m;
      const dec = (num.split(".")[1] ?? "").length;
      const counter = { v: 0 };
      const w = metric.getBoundingClientRect().width;
      gsap.set(metric, { display: "inline-block", width: w, textAlign: "right" });
      metric.textContent = pre + (0).toFixed(dec) + post;
      tl.to(
        counter,
        {
          v: parseFloat(num),
          duration: 1.3,
          ease: "power3.out",
          onUpdate: () => {
            metric.textContent = pre + counter.v.toFixed(dec) + post;
          },
          onComplete: () => {
            metric.textContent = final;
            gsap.set(metric, { clearProps: "display,width,textAlign" });
          },
        },
        0.42
      );
    }

    if (defer) {
      ScrollTrigger.create({ trigger: defer, start: "top 80%", once: true, onEnter: () => tl.play() });
    }

    // Screens: each frame sits dark until it scrolls in, then powers on under a scan line
    const frames = q("[data-screen]") as HTMLElement[];
    if (frames.length) {
      const imgs = frames.map((f) => f.querySelector("img")).filter(Boolean) as HTMLImageElement[];
      const scan = gsap.timeline({ paused: true });
      frames.forEach((f, i) => {
        const img = f.querySelector("img");
        const beam = f.querySelector("[data-scan]");
        const at = i * 0.13;
        if (img) {
          scan.fromTo(
            img,
            { clipPath: CLIP_OFF },
            { clipPath: CLIP_ON, duration: 1, ease: "power2.inOut", clearProps: "clipPath" },
            at
          );
        }
        if (beam) {
          scan
            .fromTo(
              beam,
              { autoAlpha: 1, yPercent: -100, y: 0 },
              { y: () => f.offsetHeight, duration: 1, ease: "power2.inOut" },
              at
            )
            .to(beam, { autoAlpha: 0, duration: 0.35, ease: "power1.out" }, at + 0.85);
        }
      });
      // fromTo renders its start state now: the screens read as switched off
      scan.progress(0).pause();

      ScrollTrigger.create({
        trigger: frames[0],
        start: "top 88%",
        once: true,
        onEnter: () => {
          // wait for the pixels (briefly), so the scan reveals a screen, not a blank
          whenDecoded(imgs, 650).then(() => {
            if (!alive) return;
            if (defer && tl.paused()) tl.play(); // reached the screens before the trigger
            scan.delay(defer ? 0.25 : 0.32).play();
          });
        },
      });
    }

    return () => {
      alive = false;
      split?.revert();
      if (metric) {
        metric.textContent = final;
        gsap.set(metric, { clearProps: "display,width,textAlign" });
      }
    };
  }, el);
}

/** The outgoing project powers down: quick, and faster than any entrance. */
export function playExit(el: HTMLElement, onDone: () => void) {
  return gsap.to(
    el,
    prefersReducedMotion()
      ? { autoAlpha: 0, duration: 0.15, ease: "none", onComplete: onDone }
      : { autoAlpha: 0, y: -10, filter: "blur(6px)", duration: 0.22, ease: "power2.in", onComplete: onDone }
  );
}

export const EXIT_PROPS = "opacity,visibility,transform,filter";

/**
 * Slide the locator to the chosen project. Within one place it stretches from
 * the old name to the new one and settles; moving to another place it drops
 * out and grows back in at the new one.
 */
export function moveMarker(marker: HTMLElement, rail: HTMLElement, btn: HTMLElement, animate: boolean) {
  const c = rail.getBoundingClientRect();
  const r = btn.getBoundingClientRect();
  if (r.height === 0) return; // index not laid out (small screens hide it)
  const x = r.left - c.left;
  const y = r.top - c.top;
  const h = r.height;
  gsap.killTweensOf(marker);
  gsap.set(marker, { width: r.width });

  if (!animate || prefersReducedMotion()) {
    marker.dataset.place = btn.dataset.place ?? "";
    gsap.set(marker, { x, y, height: h, autoAlpha: 1, scaleX: 1 });
    return;
  }

  const x0 = gsap.getProperty(marker, "x") as number;
  const y0 = gsap.getProperty(marker, "y") as number;
  const h0 = gsap.getProperty(marker, "height") as number;
  const place = btn.dataset.place ?? "";
  const samePlace = marker.dataset.place === place;
  marker.dataset.place = place;

  if (samePlace && Math.abs(x - x0) < 1) {
    // same column, same place: stretch to cover both, then let go of the old end
    const top = Math.min(y0, y);
    const bottom = Math.max(y0 + h0, y + h);
    gsap
      .timeline()
      .to(marker, { y: top, height: bottom - top, duration: 0.2, ease: "power2.in" })
      .to(marker, { y, height: h, duration: 0.55, ease: EASE_OUT });
  } else if (samePlace) {
    // same place, wrapped row (small screens): glide
    gsap.to(marker, { x, y, height: h, duration: 0.5, ease: EASE_OUT });
  } else {
    // a different place: fold away here, open again there
    gsap
      .timeline()
      .to(marker, { autoAlpha: 0, scaleX: 0.6, duration: 0.16, ease: "power2.in" })
      .set(marker, { x, y })
      .fromTo(marker, { autoAlpha: 0, scaleX: 0.6 }, { autoAlpha: 1, scaleX: 1, height: h, duration: 0.55, ease: EASE_OUT });
  }
}

/** Bring the project column's top into view if it is off-screen or tucked under the bar. */
export function bringIntoView(col: HTMLElement) {
  const top = col.getBoundingClientRect().top;
  const desktop = window.matchMedia("(min-width: 1024px)").matches;
  // small screens: park the project strip right under the bar
  const offset = desktop ? 112 : window.matchMedia("(min-width: 640px)").matches ? 72 : 64;
  if (top >= offset - 8 && top <= window.innerHeight * 0.6) return;
  const target = top + window.scrollY - offset;
  const lenis = getLenis();
  if (lenis) lenis.scrollTo(target, { duration: 0.9 });
  else window.scrollTo({ top: target, behavior: prefersReducedMotion() ? "auto" : "smooth" });
}

/**
 * A peek at the project under the pointer: its first screen opens beside the
 * index and trails the cursor, tilting a little with how fast it moves. While
 * it is open the project column steps back, so the peek reads as a layer above
 * the page rather than a card dropped on top of the text.
 */
export function createPreview(rail: HTMLElement, card: HTMLElement, img: HTMLImageElement, dim: HTMLElement) {
  const reduced = prefersReducedMotion();
  const yTo = gsap.quickTo(card, "y", { duration: 0.55, ease: "power3" });
  const rTo = gsap.quickTo(card, "rotation", { duration: 0.8, ease: "power3" });
  const nameEl = card.querySelector<HTMLElement>("[data-preview-name]");
  let shown = false;
  let pointerY = 0;
  let lastY = 0;

  /** Centre on the pointer, but never past the bar above or the screen's bottom edge. */
  const target = () => {
    const top = rail.getBoundingClientRect().top;
    const h = card.offsetHeight;
    const y = pointerY - top - h / 2;
    return gsap.utils.clamp(96 - top, window.innerHeight - 24 - h - top, y);
  };

  const onMove = (e: PointerEvent) => {
    pointerY = e.clientY;
    if (shown) {
      if (reduced) gsap.set(card, { y: target() });
      else {
        yTo(target());
        rTo(gsap.utils.clamp(-5, 5, (e.clientY - lastY) * 0.4));
      }
    }
    lastY = e.clientY;
  };
  rail.addEventListener("pointermove", onMove);

  return {
    show(p: { name: string; screen: { src: string; w: number; h: number; kind: string } }, e: { clientY: number }) {
      const s = p.screen;
      pointerY = e.clientY;
      card.style.width = `${s.kind === "phone" ? 172 : 320}px`;
      img.style.aspectRatio = `${s.w} / ${s.h}`;
      if (img.getAttribute("src") !== s.src) img.src = s.src;
      if (nameEl) nameEl.textContent = p.name;
      dim.classList.add("is-peeking");
      if (shown) return;
      shown = true;
      gsap.killTweensOf(card, "autoAlpha,clipPath");
      gsap.set(card, { y: target(), rotation: 0, autoAlpha: 1 }); // opaque from the first frame
      gsap.fromTo(
        card,
        { clipPath: "inset(50% 50% 50% 50% round 14px)" },
        { clipPath: "inset(0% 0% 0% 0% round 14px)", duration: reduced ? 0.15 : 0.5, ease: EASE_OUT }
      );
    },
    hide() {
      dim.classList.remove("is-peeking");
      if (!shown) return;
      shown = false;
      rTo(0);
      gsap.killTweensOf(card, "autoAlpha,clipPath");
      gsap.to(card, {
        clipPath: "inset(50% 50% 50% 50% round 14px)",
        duration: 0.2,
        ease: "power2.in",
        onComplete: () => gsap.set(card, { autoAlpha: 0 }),
      });
    },
    destroy() {
      rail.removeEventListener("pointermove", onMove);
      dim.classList.remove("is-peeking");
      gsap.killTweensOf(card);
    },
  };
}

/** Nudge a horizontal strip once, so it reads as something you can swipe. */
export function peekStrip(strip: HTMLElement) {
  if (prefersReducedMotion() || strip.scrollWidth <= strip.clientWidth) return null;
  const tl = gsap.timeline({ paused: true });
  tl.to(strip, { scrollLeft: 96, duration: 0.7, ease: "power2.inOut" }).to(strip, {
    scrollLeft: 0,
    duration: 0.8,
    ease: "power2.inOut",
    delay: 0.15,
  });
  const st = ScrollTrigger.create({ trigger: strip, start: "top 85%", once: true, onEnter: () => tl.play() });
  const stop = () => tl.kill(); // the visitor's own swipe wins
  strip.addEventListener("pointerdown", stop, { once: true });
  return () => {
    st.kill();
    tl.kill();
    strip.removeEventListener("pointerdown", stop);
  };
}

const fetched = new Set<string>();
/** Warm the cache for a project's screens before it is chosen. */
export function prefetchScreens(srcs: string[]) {
  srcs.forEach((src) => {
    if (fetched.has(src)) return;
    fetched.add(src);
    const img = new window.Image();
    img.decoding = "async";
    img.src = src;
  });
}
