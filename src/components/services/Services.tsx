import { ArrowDownRight } from "lucide-react";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Reveal } from "@/components/shared/Reveal";
import { ProjectLink } from "@/components/shared/ProjectLink";
import { SERVICES } from "@/data/services";
import { PROJECTS } from "@/data/projects";
import { cn } from "@/lib/cn";
import { DataDiagram, FlowDiagram, MobileDiagram, SystemDiagram, WebDiagram } from "./Diagrams";

const DIAGRAMS: Record<string, () => React.JSX.Element> = {
  "custom-software": SystemDiagram,
  "web-apps": WebDiagram,
  "mobile-apps": MobileDiagram,
  automation: FlowDiagram,
  "data-dashboards": DataDiagram,
};

/**
 * Five services as a bento: custom software, the broadest, stands tall; each
 * tile draws the shape of its work and links to the project that proves it.
 */
export function Services() {
  return (
    <Section id="services" label="services">
      <Reveal>
        <SectionHeading title="What we build." description="Each service links to a project where we already did it." />
      </Reveal>

      <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
        {SERVICES.map((s, i) => {
          const Icon = s.icon;
          const Diagram = DIAGRAMS[s.id];
          const proof = PROJECTS.find((p) => p.id === s.proof);
          const tall = i === 0;
          return (
            <Reveal
              as="li"
              key={s.id}
              delay={i * 0.06}
              className={cn("h-full", tall && "sm:col-span-2 lg:col-span-1 lg:row-span-2")}
            >
              <div className="svc-tile group flex h-full flex-col rounded-2xl border border-hairline bg-surface/35 p-4 transition-colors duration-500 hover:border-electric/40 hover:bg-surface/60 sm:p-6">
                {Diagram && (
                  <div
                    className={cn(
                      "hidden text-electric-bright/85 transition-colors duration-500 group-hover:text-electric-bright sm:block",
                      tall ? "h-40 lg:mb-6 lg:min-h-[15rem] lg:flex-1" : "h-32"
                    )}
                  >
                    <Diagram />
                  </div>
                )}

                <div className="flex items-center gap-3 sm:mt-5 sm:block">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-hairline text-electric-bright sm:hidden">
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <h3
                    className={cn(
                      "font-display font-semibold leading-snug tracking-[-0.02em] text-ink",
                      tall ? "text-xl sm:text-2xl" : "text-lg sm:text-xl"
                    )}
                  >
                    {s.title}
                  </h3>
                </div>
                <p className="mt-2 hidden text-sm leading-relaxed text-muted sm:mb-5 sm:block">{s.summary}</p>

                {proof && (
                  <ProjectLink
                    id={proof.id}
                    className="group/proof mt-4 flex items-center justify-between gap-2 border-t border-hairline/60 pt-4 text-sm sm:mt-auto"
                  >
                    <span className="min-w-0 truncate">
                      <span className="text-muted">Proof: </span>
                      <span className="font-medium text-ink transition-colors group-hover/proof:text-electric-bright">
                        {proof.name} · {proof.metricValue}
                      </span>
                    </span>
                    <ArrowDownRight
                      className="h-4 w-4 shrink-0 text-muted transition-transform duration-300 group-hover/proof:translate-x-0.5 group-hover/proof:translate-y-0.5 group-hover/proof:text-electric-bright"
                      aria-hidden
                    />
                  </ProjectLink>
                )}
              </div>
            </Reveal>
          );
        })}
      </ul>
    </Section>
  );
}
