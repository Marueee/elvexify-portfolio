"use client";

import { useRef, type ReactNode, type PointerEvent } from "react";
import { cn } from "@/lib/cn";
import { gsap, prefersReducedMotion } from "@/lib/motion";

interface MagneticButtonProps {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "ghost" | "outline";
  className?: string;
  ariaLabel?: string;
}

const VARIANTS: Record<string, string> = {
  primary:
    "bg-electric text-white shadow-[0_14px_40px_-12px_rgba(43,91,255,0.7)] hover:bg-electric-bright",
  outline:
    "border border-hairline text-ink hover:border-electric/70 hover:text-ink bg-[rgb(var(--c-tint)/0.02)]",
  ghost: "text-ink-soft hover:text-ink bg-[rgb(var(--c-tint)/0.03)] hover:bg-[rgb(var(--c-tint)/0.06)]",
};

export function MagneticButton({
  children,
  href,
  onClick,
  variant = "primary",
  className,
  ariaLabel,
}: MagneticButtonProps) {
  // set up on the first mouse move, so touch screens never pay for it
  const pull = useRef<{ x: gsap.QuickToFunc; y: gsap.QuickToFunc } | null>(null);

  function handleMove(e: PointerEvent<HTMLAnchorElement>) {
    if (e.pointerType !== "mouse" || prefersReducedMotion()) return;
    const el = e.currentTarget;
    pull.current ??= {
      x: gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" }),
      y: gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" }),
    };
    const r = el.getBoundingClientRect();
    pull.current.x((e.clientX - (r.left + r.width / 2)) * 0.28);
    pull.current.y((e.clientY - (r.top + r.height / 2)) * 0.4);
  }
  function reset() {
    pull.current?.x(0);
    pull.current?.y(0);
  }

  return (
    <a
      href={href}
      onClick={onClick}
      onPointerMove={handleMove}
      onPointerLeave={reset}
      aria-label={ariaLabel}
      className={cn(
        "group relative inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-colors duration-300 sm:px-7 sm:py-3.5",
        VARIANTS[variant],
        className
      )}
    >
      {children}
    </a>
  );
}
