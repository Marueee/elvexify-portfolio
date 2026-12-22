"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { NAV_LINKS, SITE } from "@/lib/site";
import { Logo } from "@/components/shared/Logo";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { cn } from "@/lib/cn";
import { lockScroll, scrollToSection } from "@/lib/motion";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  /** The menu stays mounted until its closing animation has played. */
  const [menuMounted, setMenuMounted] = useState(false);
  const [active, setActive] = useState<string>("#home");
  const linksRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = NAV_LINKS.map((l) => l.href).filter((h) => h.startsWith("#"));
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive("#" + e.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((s) => {
      const el = document.querySelector(s);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);

  // the pill slides to the active link, and re-seats itself when fonts or layout change
  useEffect(() => {
    const links = linksRef.current;
    const pill = pillRef.current;
    if (!links || !pill) return;
    const seat = () => {
      const a = links.querySelector<HTMLElement>(`a[href="${active}"]`);
      if (!a?.offsetWidth) return; // desktop links are not laid out on small screens
      pill.style.width = `${a.offsetWidth}px`;
      pill.style.transform = `translateX(${a.offsetLeft}px)`;
      pill.style.opacity = "1";
    };
    seat();
    const ro = new ResizeObserver(seat);
    ro.observe(links);
    return () => ro.disconnect();
  }, [active]);

  // lock scroll when mobile menu open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    lockScroll(open);
    return () => {
      document.body.style.overflow = "";
      lockScroll(false);
    };
  }, [open]);

  /** Close the phone menu and go where its link points. */
  const follow = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    e.stopPropagation(); // keep Lenis's own anchor handling from scrolling too
    setOpen(false);
    scrollToSection(e.currentTarget.hash);
  };

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-500",
          scrolled
            ? "border-b border-hairline/70 bg-base/95 lg:bg-base/70 lg:backdrop-blur-xl"
            : "border-b border-transparent bg-transparent"
        )}
      >
        <nav
          aria-label="Primary"
          className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:h-[72px] sm:px-8"
        >
          <a
            href="#home"
            className="group flex items-center transition-opacity hover:opacity-90"
            aria-label="Elvexify home"
          >
            <Logo size={36} className="h-8 sm:h-9" />
          </a>

          {/* Desktop links */}
          <div ref={linksRef} className="relative hidden lg:block">
            <span
              ref={pillRef}
              aria-hidden
              className="nav-pill absolute inset-y-0 left-0 rounded-full bg-[rgb(var(--c-tint)/0.06)] opacity-0 ring-1 ring-hairline"
            />
            <ul className="flex items-center gap-1">
              {NAV_LINKS.map((link) => (
                <li key={link.href} className="flex">
                  <a
                    href={link.href}
                    className={cn(
                      "relative rounded-full px-3.5 py-2 text-sm transition-colors duration-300",
                      active === link.href
                        ? "text-ink"
                        : "text-muted hover:text-ink"
                    )}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />

            <a
              href="#contact"
              className="hidden items-center gap-1.5 rounded-full bg-electric px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-electric-bright lg:inline-flex"
            >
              Let&apos;s Talk
              <ArrowUpRight className="h-4 w-4" />
            </a>

            <button
              type="button"
              onClick={() => {
                if (!open) setMenuMounted(true);
                setOpen(!open);
              }}
              aria-expanded={open}
              aria-label={open ? "Close menu" : "Open menu"}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-hairline text-ink transition-colors hover:border-electric/60 lg:hidden"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile menu */}
      {menuMounted && (
          <div
            data-open={open}
            inert={!open}
            onAnimationEnd={(e) => {
              if (e.target === e.currentTarget && !open) setMenuMounted(false);
            }}
            className="mobile-menu fixed inset-0 z-40 lg:hidden"
          >
            <div className="absolute inset-0 bg-base" />
            <nav
              aria-label="Mobile"
              className="relative mx-auto flex h-full max-w-md flex-col px-6 pt-24"
            >
              <div className="mb-6 flex justify-end">
                <ThemeToggle />
              </div>
              <ul className="flex flex-col gap-1">
                {NAV_LINKS.map((link, i) => (
                  <li key={link.href} className="mobile-menu-item" style={{ animationDelay: `${0.05 + i * 0.05}s` }}>
                    <a
                      href={link.href}
                      onClick={follow}
                      className={cn(
                        "flex items-center justify-between border-b border-hairline/60 py-4 font-display text-2xl font-medium",
                        active === link.href ? "text-ink" : "text-ink-soft"
                      )}
                    >
                      {link.label}
                      <ArrowUpRight className="h-5 w-5 text-faint" />
                    </a>
                  </li>
                ))}
              </ul>
              <a
                href="#contact"
                onClick={follow}
                className="mt-8 inline-flex items-center justify-center gap-2 rounded-full bg-electric px-6 py-4 text-base font-medium text-white"
              >
                Let&apos;s Talk
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <p className="mt-auto pb-10 font-mono text-xs uppercase tracking-widest text-faint">
                {SITE.tagline}
              </p>
            </nav>
          </div>
      )}
    </>
  );
}
