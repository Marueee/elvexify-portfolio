"use client";

import type { ReactNode } from "react";
import { jumpToProject } from "@/lib/motion";
import { cn } from "@/lib/cn";

/** A real link to a project card that scrolls there and highlights it. */
export function ProjectLink({
  id,
  className,
  children,
}: {
  id: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a
      href={`#project-${id}`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation(); // keep Lenis's own anchor handling from scrolling over ours
        jumpToProject(id);
      }}
      className={cn("cursor-pointer", className)}
    >
      {children}
    </a>
  );
}
