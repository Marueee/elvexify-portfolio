import { Navbar } from "@/components/navbar/Navbar";
import { ScrollProgress } from "@/components/shared/ScrollProgress";
import { Hero } from "@/components/hero/Hero";
import { Projects } from "@/components/projects/Projects";
import { Services } from "@/components/services/Services";
import { Process } from "@/components/process/Process";
import { Team } from "@/components/team/Team";
import { Technologies } from "@/components/technologies/Technologies";
import { Cta } from "@/components/cta/Cta";
import { Footer } from "@/components/footer/Footer";
import { MotionRoot } from "@/components/shared/MotionRoot";

export default function Home() {
  return (
    <>
      <ScrollProgress />
      <Navbar />
      <main id="main">
        <Hero />
        <Projects />
        <Services />
        <Process />
        <Team />
        <Technologies />
        <Cta />
      </main>
      <Footer />
      <MotionRoot />
    </>
  );
}
