import { cn } from "@/lib/cn";
import type { ReactNode } from "react";

export function Section({
  id,
  children,
  className,
  containerClassName,
  label,
}: {
  id?: string;
  children: ReactNode;
  className?: string;
  containerClassName?: string;
  label?: string;
}) {
  return (
    <section
      id={id}
      data-section={label}
      className={cn("relative scroll-mt-20 py-16 sm:py-20 lg:py-24", className)}
    >
      <div className={cn("mx-auto w-full max-w-7xl px-5 sm:px-8", containerClassName)}>
        {children}
      </div>
    </section>
  );
}
