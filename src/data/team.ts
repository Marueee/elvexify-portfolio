export interface TeamMember {
  id: string;
  name: string;
  /** The name used on project credits */
  short: string;
  role: string;
  specialty: string;
  interests: string[];
  accent: "electric" | "violet" | "cyan";
  image: string;
  /** Backdrop removed, framed to a shared head size (scripts/cut-team.cjs) */
  cutout: string;
  initials: string;
}

export const TEAM: TeamMember[] = [
  {
    id: "haikal",
    short: "Haikal",
    name: "Muhammad Haikal bin Mohd Jaki",
    role: "Co-Founder & Technical Lead",
    specialty:
      "Leads system architecture, enterprise platform delivery, and full-stack engineering discipline across all Elvexify engagements.",
    interests: ["System Architecture", "Enterprise Platforms", "Next.js", "Laravel"],
    accent: "electric",
    image: "/team/haikal.jpeg",
    cutout: "/team/cut/haikal.webp",
    initials: "MH",
  },
  {
    id: "aiman-hakimi",
    short: "Aiman Hakimi",
    name: "Muhammad Aiman Hakimi bin Abdul Wahid",
    role: "AI & Machine Learning Lead",
    specialty:
      "Architects intelligent diagnostic models, on-device Edge AI pipelines, and computer vision classification systems.",
    interests: ["Computer Vision", "TensorFlow Lite", "Edge AI", "Model Optimization"],
    accent: "cyan",
    image: "/team/aiman-hakimi.jpeg",
    cutout: "/team/cut/aiman-hakimi.webp",
    initials: "AH",
  },
  {
    id: "azim",
    short: "Azim",
    name: "Muhammad Azim bin Mat Kala",
    role: "Full-Stack & Web Platform Engineer",
    specialty:
      "Specializes in robust enterprise web applications, real-time database models, and reactive dashboard workflows.",
    interests: ["Laravel", "Livewire", "PostgreSQL", "React"],
    accent: "violet",
    image: "/team/azim.jpeg",
    cutout: "/team/cut/azim.webp",
    initials: "AM",
  },
  {
    id: "ilyas",
    short: "Ilyas",
    name: "Muhammad Ilyas bin Kamal Nawawi",
    role: "IoT & Embedded Systems Engineer",
    specialty:
      "Engineers connected microcontrollers, telemetry sensors, and low-latency cloud-to-hardware data transmission pipelines.",
    interests: ["ESP32-S3", "IoT Sensors", "Embedded C++", "Cloud Telemetry"],
    accent: "electric",
    image: "/team/ilyas.jpeg",
    cutout: "/team/cut/ilyas.webp",
    initials: "IL",
  },
  {
    id: "luqmanul",
    short: "Luqmanul",
    name: "Luqmanul Hakeem bin Zulkarnain",
    role: "Mobile Product & Software Engineer",
    specialty:
      "Builds high-performance, offline-first mobile applications with native fluidity and ergonomic design systems.",
    interests: ["Flutter", "Dart", "Mobile Architecture", "Supabase"],
    accent: "cyan",
    image: "/team/luqmanul.jpeg",
    cutout: "/team/cut/luqmanul.webp",
    initials: "LH",
  },
  {
    id: "aiman-junaidih",
    short: "Aiman Junaidih",
    name: "Mohammad Aiman bin Junaidih",
    role: "Cybersecurity & Systems Engineer",
    specialty:
      "Focuses on threat defense architectures, secure API protocols, and interactive gamified security simulation engines.",
    interests: ["Application Security", "Threat Detection", "DevSecOps", "Cloud Security"],
    accent: "violet",
    image: "/team/aiman-junaidih.png",
    cutout: "/team/cut/aiman-junaidih.webp",
    initials: "AJ",
  },
];
