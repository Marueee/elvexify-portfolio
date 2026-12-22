import type { ElementType, ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  /** stagger delay in seconds */
  delay?: number;
  /** travel distance in px */
  y?: number;
  className?: string;
  as?: ElementType;
}

/**
 * Scroll-reveal that never depends on the app bundle:
 * - Without JS, content is fully visible (the `.js` class is never added).
 * - With JS, elements start hidden and REVEAL_SCRIPT, inlined at the end of
 *   the HTML, shows them as they scroll in. Someone on a slow connection who
 *   scrolls before React has arrived still sees every section.
 */
export function Reveal({ children, delay = 0, y = 22, className, as: Tag = "div" }: RevealProps) {
  return (
    <Tag
      data-reveal=""
      className={className}
      // `is-visible` may be on the element before React hydrates it
      suppressHydrationWarning
      style={
        {
          "--reveal-delay": `${delay}s`,
          "--reveal-y": `${y}px`,
        } as React.CSSProperties
      }
    >
      {children}
    </Tag>
  );
}

export const REVEAL_SCRIPT = `(function(){var els=document.querySelectorAll("[data-reveal]");function show(el){el.classList.add("is-visible")}if(!("IntersectionObserver" in window)){els.forEach(show);return}var io=new IntersectionObserver(function(entries){entries.forEach(function(e){if(e.isIntersecting){show(e.target);io.unobserve(e.target)}})},{rootMargin:"0px 0px -10% 0px",threshold:0.12});els.forEach(function(el){io.observe(el)})})()`;
