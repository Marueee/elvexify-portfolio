import { Code2, FileSearch, ListChecks, MousePointerClick, RefreshCw, ShieldCheck } from "lucide-react";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Reveal } from "@/components/shared/Reveal";

const STEPS = [
  { title: "Discover", line: "Understand the problem and the people first.", get: "Problem brief", icon: FileSearch },
  { title: "Define", line: "Agree on a clear, scoped solution.", get: "Scope and plan", icon: ListChecks },
  { title: "Design", line: "Shape the experience and architecture together.", get: "Clickable prototype", icon: MousePointerClick },
  { title: "Develop", line: "Clean, tested, maintainable code.", get: "Working builds", icon: Code2 },
  { title: "Test", line: "Proven under real conditions.", get: "Tested release", icon: ShieldCheck },
  { title: "Evolve", line: "Measure, learn and improve after launch.", get: "Ongoing improvements", icon: RefreshCw },
];

/**
 * Six steps on one line, each naming what the client walks away with. The rail
 * draws with scroll and lights each step (MotionRoot's [data-pipeline]); once
 * complete, a signal keeps travelling along it.
 */
export function Process() {
  return (
    <Section id="process" label="process">
      <Reveal>
        <SectionHeading
          title="How we work."
          description="Six steps, from the first call to after launch. You get something real at every one."
        />
      </Reveal>

      <ol
        data-pipeline
        className="relative mt-12 grid grid-cols-1 gap-y-8 pl-9 sm:grid-cols-2 sm:gap-x-8 sm:pl-0 lg:grid-cols-6 lg:gap-x-4 lg:gap-y-0 lg:pt-12"
      >
        {/* rail */}
        <span
          aria-hidden
          className="absolute bottom-2 left-[7px] top-2 w-px bg-hairline sm:hidden lg:bottom-auto lg:left-0 lg:right-0 lg:top-[7px] lg:block lg:h-px lg:w-auto"
        />
        <span
          aria-hidden
          data-pipeline-line
          className="absolute bottom-2 left-[7px] top-2 w-px origin-top bg-gradient-to-b from-electric via-violet to-cyan sm:hidden lg:bottom-auto lg:left-0 lg:right-0 lg:top-[7px] lg:block lg:h-px lg:w-auto lg:origin-left lg:bg-gradient-to-r"
        />
        {/* the signal that keeps moving once the rail is complete */}
        <span aria-hidden className="pipeline-signal sm:hidden lg:block" />

        {STEPS.map((step, i) => {
          const Icon = step.icon;
          return (
            <li key={step.title} data-stop className="process-step group relative flex flex-col lg:pr-2">
              <span
                aria-hidden
                className="pipeline-node absolute -left-9 top-1.5 h-[15px] w-[15px] rounded-full border border-hairline bg-base sm:hidden lg:-top-12 lg:left-0 lg:block"
              />
              <p className="text-xs text-muted tabular-nums">Step {i + 1}</p>
              <h3 className="mt-1 font-display text-2xl font-semibold tracking-[-0.02em] text-ink">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft lg:mb-4">{step.line}</p>
              <p className="mt-4 inline-flex w-fit items-center gap-2 rounded-full border border-hairline bg-surface/50 py-1.5 pl-2 pr-3.5 text-sm text-ink transition-colors duration-300 group-hover:border-electric/50 lg:mt-auto">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-electric/15 text-electric-bright">
                  <Icon className="h-3.5 w-3.5" aria-hidden />
                </span>
                <span>
                  <span className="sr-only">You get: </span>
                  {step.get}
                </span>
              </p>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
