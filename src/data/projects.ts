export interface Project {
  id: string;
  name: string;
  fullTitle: string;
  client: string;
  /** Team member id (see data/team.ts) who owns this project */
  owner: string;
  category: "AI & Smart Agriculture" | "Enterprise Web Platform" | "IoT & Wearable Systems" | "IoT & Embedded ML" | "Cybersecurity & EdTech" | "Event & Academic Platform" | "Small Business Website";
  filterCategory: "ai-ml" | "iot" | "web" | "mobile";
  summary: string;
  problem: string;
  solution: string;
  result: string;
  technologies: string[];
  accent: "electric" | "violet" | "cyan";
  metricValue: string;
  metricLabel: string;
  logoUrl: string;
  coverImage: string;
  secondaryImage?: string;
  previewType: "multi-mobile" | "web-dashboard" | "mobile-device" | "device-mockup";
  /** Public address of the shipped product, when it is live */
  liveUrl?: string;
  /** The place this system actually runs; groups the Work section */
  setting: SettingId;
  /** One plain sentence, under ~70 characters */
  whereItRuns: string;
  /** Result sentence with the metric woven in; "{{metric}}" marks where metricValue goes */
  resultText: string;
  /** Real screenshots, shown at (never beyond) their intrinsic pixel size */
  screens: Screen[];
}

export type SettingId = "field" | "campus" | "kitchen";

export interface Screen {
  src: string;
  kind: "phone" | "web" | "mockup";
  w: number;
  h: number;
  alt: string;
}

export const SETTINGS: { id: SettingId; title: string; blurb: string }[] = [
  { id: "field", title: "In the field", blurb: "Hardware and on-device AI working outdoors, often offline." },
  { id: "campus", title: "On campus", blurb: "Systems that replace paper and email for students, staff and juries." },
  { id: "kitchen", title: "In a kitchen in Kapar", blurb: "A live storefront for a home bakery." },
];

export const PROJECTS: Project[] = [
  {
    id: "paddyai",
    setting: "field",
    whereItRuns: "On a farmer's phone in the paddy field, with no signal needed",
    resultText:
      "Disease classification in under 1 second, at {{metric}} accuracy, with live confidence scores and diagnostic advice for farmers in the field.",
    screens: [
      {
        src: "/projects/paddyai-detect.webp",
        kind: "phone",
        w: 173,
        h: 384,
        alt: "PaddyAI detection screen: a photo of a rice leaf with the result \"Leaf Blast\" and a short description of the fungal disease.",
      },
      {
        src: "/projects/paddyai-dashboard.webp",
        kind: "phone",
        w: 173,
        h: 384,
        alt: "PaddyAI home screen with quick actions for detecting disease, marketplace, history and weather, and a count of total, healthy and diseased scans.",
      },
      {
        src: "/projects/paddyai-auth.webp",
        kind: "phone",
        w: 173,
        h: 384,
        alt: "PaddyAI sign-up screen asking whether the user is a farmer or a supplier, with email and password fields.",
      },
    ],
    owner: "aiman-hakimi",
    name: "PaddyAI",
    fullTitle: "AI-Powered Paddy Disease Detection & Monitoring System",
    client: "Smart Agriculture & Crop Health",
    category: "AI & Smart Agriculture",
    filterCategory: "ai-ml",
    summary:
      "An AI-powered smart agriculture mobile solution developed to assist paddy farmers with instant image-based disease detection, field health logging, and proactive treatment guidance.",
    problem:
      "Delayed diagnosis of common crop diseases like Leaf Blast and Brown Spot leads to severe harvest losses, excessive chemical wastage, and reduced farmer income across rural farming communities.",
    solution:
      "Engineered an on-device TensorFlow Lite image classification engine within a Flutter mobile application, backed by Supabase for disease history tracking and offline-first field detection.",
    result:
      "Instant disease classification in under 1 second with real-time confidence scores and diagnostic advice for farmers in the field.",
    technologies: [
      "Flutter",
      "Dart",
      "TensorFlow Lite",
      "Edge AI",
      "Image Classification",
      "Supabase",
      "Offline-First",
    ],
    accent: "cyan",
    metricValue: "98%+",
    metricLabel: "disease classification accuracy",
    logoUrl: "/projects/paddyai-logo.webp",
    coverImage: "/projects/paddyai-detect.webp",
    secondaryImage: "/projects/paddyai-dashboard.webp",
    previewType: "multi-mobile",
  },
  {
    id: "internintrack",
    setting: "campus",
    whereItRuns: "Shared by students, lecturers and company supervisors",
    resultText:
      "Student check-ins, monthly attendance reports and multi-tier supervisor evaluations are now {{metric}} digital.",
    screens: [
      {
        src: "/projects/internintrack-attendance.webp",
        kind: "web",
        w: 768,
        h: 413,
        alt: "InternIntrack attendance tracker showing a check-in and check-out card, an attendance summary with a 90% rate and a monthly calendar.",
      },
      {
        src: "/projects/internintrack-dashboard.webp",
        kind: "web",
        w: 768,
        h: 413,
        alt: "InternIntrack student dashboard showing internship progress, skills learned, log submission counts and attendance totals.",
      },
    ],
    owner: "haikal",
    name: "InternIntrack",
    fullTitle: "Digital Internship Monitoring & Management System",
    client: "Higher Education & Industry Placement",
    category: "Enterprise Web Platform",
    filterCategory: "web",
    summary:
      "A comprehensive web-based internship monitoring and management system designed to coordinate students, academic supervisors, and corporate mentors through paperless workflows.",
    problem:
      "Traditional internship oversight relied on manual paper logbooks, fragmented email check-ins, and slow supervisor approvals, causing administrative overhead and verification bottlenecks.",
    solution:
      "Delivered a reactive Laravel & Livewire portal with Spatie role-based access control, automated attendance check-ins, weekly log submissions, and instant rubric scoring.",
    result:
      "100% digital transition for student daily check-ins, monthly attendance reporting, and multi-tier supervisor evaluations.",
    technologies: [
      "Laravel (MVC)",
      "PHP",
      "Livewire",
      "Tailwind CSS",
      "Spatie Permissions",
      "Supabase / PostgreSQL",
    ],
    accent: "electric",
    metricValue: "100%",
    metricLabel: "digital log & supervisor sign-off",
    logoUrl: "/projects/internintrack-logo.webp",
    coverImage: "/projects/internintrack-attendance.webp",
    secondaryImage: "/projects/internintrack-dashboard.webp",
    previewType: "web-dashboard",
  },
  {
    id: "safehajj",
    setting: "field",
    whereItRuns: "On the wrist of elderly pilgrims during Hajj and Umrah",
    resultText:
      "Emergency alerts transmit in {{metric}}, with live GPS tracking, automated distress alerts and built-in pilgrimage guides.",
    screens: [
      {
        src: "/projects/safehajj-app.webp",
        kind: "phone",
        w: 231,
        h: 512,
        alt: "SafeHajj companion app home screen with a greeting, the Hijri date, a prayer time countdown and quick actions including a Umrah and Hajj guide.",
      },
    ],
    owner: "azim",
    name: "SafeHajj",
    fullTitle: "Smart IoT Wearable for Pilgrim Location & Health Monitoring",
    client: "Hajj & Umrah Pilgrim Safety",
    category: "IoT & Wearable Systems",
    filterCategory: "iot",
    summary:
      "An IoT-based wearable safety and telemetry system designed to protect elderly and high-risk pilgrims during Hajj and Umrah through continuous location tracking and vitals monitoring.",
    problem:
      "Densely crowded pilgrimage environments pose significant risks of elderly pilgrims getting lost, dehydrated, or experiencing unnoticed medical emergencies under extreme heat.",
    solution:
      "Integrated custom ESP32-S3 wearable hardware with GPS and biometric sensors, transmitting real-time telemetry to Supabase cloud and a companion Flutter emergency response application.",
    result:
      "Rapid emergency dispatch capability with live GPS tracking, automated distress alerts, and essential pilgrimage guide integrations.",
    technologies: [
      "ESP32-S3",
      "IoT Biometrics",
      "GPS Tracking",
      "Flutter",
      "Arduino C++",
      "Supabase Telemetry",
    ],
    accent: "violet",
    metricValue: "<2s",
    metricLabel: "emergency alert transmission",
    logoUrl: "/projects/safehajj-logo.webp",
    coverImage: "/projects/safehajj-app.webp",
    previewType: "mobile-device",
  },
  {
    id: "waterguard",
    setting: "field",
    whereItRuns: "Submerged in freshwater fish ponds, reporting to a phone",
    resultText:
      "Continuous 24/7 water quality analysis, with {{metric}} prediction confidence and automated threshold warnings.",
    screens: [
      {
        src: "/projects/waterguard-dashboard.webp",
        kind: "phone",
        w: 270,
        h: 594,
        alt: "Smart WaterGuard dashboard showing pH 6.8, temperature 28.2 °C and TDS 967.8 ppm, with a machine-learning verdict of \"Safe\" at 98.8% confidence.",
      },
      {
        src: "/projects/waterguard-history.webp",
        kind: "phone",
        w: 270,
        h: 594,
        alt: "Smart WaterGuard history screen with a pH level line chart over time and average, minimum and maximum statistics.",
      },
    ],
    owner: "ilyas",
    name: "Smart WaterGuard",
    fullTitle: "IoT & AI Water Quality Monitoring System",
    client: "Freshwater Aquaculture Operators",
    category: "IoT & Embedded ML",
    filterCategory: "iot",
    summary:
      "An automated IoT and AI monitoring solution empowering freshwater aquaculture operators with continuous water condition telemetry and predictive health classification.",
    problem:
      "Unnoticed changes in water pH, temperature, and Total Dissolved Solids (TDS) cause sudden fish mortality, water contamination, and severe financial losses in aquaculture farms.",
    solution:
      "Connected submersible IoT sensor arrays to ESP32 microcontrollers with embedded TensorFlow Lite models, streaming telemetry and predictive safe/unsafe alerts to a Flutter dashboard.",
    result:
      "Continuous 24/7 water quality analysis with 98.8% machine learning prediction confidence and automated threshold warnings.",
    technologies: [
      "ESP32",
      "IoT Sensors (pH/TDS/Temp)",
      "Flutter",
      "Dart",
      "TensorFlow Lite",
      "Supabase",
    ],
    accent: "cyan",
    metricValue: "98.8%",
    metricLabel: "ML water safety prediction",
    logoUrl: "/projects/waterguard-logo.webp",
    coverImage: "/projects/waterguard-dashboard.webp",
    secondaryImage: "/projects/waterguard-history.webp",
    previewType: "multi-mobile",
  },
  {
    id: "cyberguard",
    setting: "campus",
    whereItRuns: "In training sessions, as phishing and attack simulations",
    resultText:
      "Users identified threats with {{metric}}+ accuracy across simulated attack scenarios, and became measurably more vigilant.",
    screens: [
      {
        src: "/projects/cyberguard-mockup.webp",
        kind: "mockup",
        w: 693,
        h: 426,
        alt: "Three phones showing CyberGuard: a home screen with learning progress, a performance screen with 82.4% accuracy, and a URL scanner flagging a dangerous link.",
      },
    ],
    owner: "aiman-junaidih",
    name: "CyberGuard",
    fullTitle: "Gamified Mobile Cybersecurity Learning & Defense Suite",
    client: "Cybersecurity Training & User Defense",
    category: "Cybersecurity & EdTech",
    filterCategory: "mobile",
    summary:
      "A gamified, mobile-first cybersecurity training application that transforms abstract security principles into practical, scenario-based defense simulations.",
    problem:
      "Passive security training fails to build instinctive defense habits, leaving non-technical users vulnerable to deceptive phishing URLs, credential theft, and smishing attacks.",
    solution:
      "Created an interactive mobile defense suite featuring on-device URL risk scanning, gamified phishing detection quizzes, interactive learning modules, and badge progression systems.",
    result:
      "Demonstrated 82.4%+ threat identification accuracy across simulated attack scenarios with measurable improvement in user vigilance.",
    technologies: [
      "Flutter",
      "Dart",
      "Gamification Engine",
      "URL & Smish Scanner",
      "Livewire Flux",
      "Supabase",
    ],
    accent: "electric",
    metricValue: "82.4%",
    metricLabel: "threat detection accuracy",
    logoUrl: "/projects/cyberguard-logo.webp",
    coverImage: "/projects/cyberguard-mockup.webp",
    previewType: "device-mockup",
  },
  {
    id: "signupgo",
    setting: "campus",
    whereItRuns: "Running registration, judging and certificates for academic events",
    resultText:
      "Every step from participant check-in to certificate delivery and post-event feedback is automated, and organizers and jury rate it {{metric}}.",
    screens: [
      {
        src: "/projects/signupgo-dashboard.webp",
        kind: "web",
        w: 760,
        h: 362,
        alt: "SignUpGo participant view of the Event Feedback page, listing two innovation expos with registration status, payment status and a star rating.",
      },
    ],
    owner: "luqmanul",
    name: "SignUpGo",
    fullTitle: "Web-Based Conference & Innovation Management System",
    client: "Academic Conferences & Innovation Competitions",
    category: "Event & Academic Platform",
    filterCategory: "web",
    summary:
      "A centralized event management platform built to streamline participant registration, payment verification, rubric-based jury judging, and automated digital certificate dispatch.",
    problem:
      "Large-scale innovation expos (e.g., TICE, UISM) face logistical bottlenecks managing paper scoring rubrics, manual payment tracking, and high-volume certificate generation.",
    solution:
      "Engineered an automated Laravel MVC platform featuring instant payment verification, digital scoring rubrics for jury reviewers, Cloudinary storage, and automated certificate generation.",
    result:
      "Automated the complete event lifecycle from participant check-in to automated digital certificate delivery and post-event feedback.",
    technologies: [
      "Laravel (MVC)",
      "PHP",
      "PostgreSQL (Supabase)",
      "Cloudinary API",
      "Gmail SMTP",
      "Tailwind CSS",
    ],
    accent: "violet",
    metricValue: "5.0★",
    metricLabel: "organizer & jury satisfaction",
    logoUrl: "/projects/signupgo-logo.webp",
    coverImage: "/projects/signupgo-dashboard.webp",
    previewType: "web-dashboard",
  },
  {
    id: "beeha-bakes",
    setting: "kitchen",
    whereItRuns: "On customers' phones, ending in a WhatsApp order",
    resultText:
      "Customers see every product, price and the 2–3 day pre-order window in one place, then order in {{metric}} over WhatsApp, with delivery or pickup across Kapar and Klang.",
    screens: [
      {
        src: "/projects/beeha-bakes.webp",
        kind: "web",
        w: 800,
        h: 500,
        alt: "BeehaBakes home page: the headline \"Sweet Moments, Made by BeehaBakes\" beside a rendered tray of brownie bites, with Order Now and View Our Menu buttons.",
      },
    ],
    owner: "haikal",
    name: "BeehaBakes",
    fullTitle: "Storefront & WhatsApp Pre-Order Site for a Home Bakery",
    client: "Home-based brownie bakery in Kapar, Selangor",
    category: "Small Business Website",
    filterCategory: "web",
    summary:
      "A live, mobile-first storefront for BeehaBakes, a home-based brownie bakery in Kapar, Selangor: the full menu with prices, real customer feedback, events and collaborations, and a four-step pre-order flow that ends in WhatsApp.",
    problem:
      "Home-based dessert orders are hard to manage when customers rely on scattered messages to find products and prices, check the pre-order window, and arrange delivery or pickup.",
    solution:
      "A scroll-animated one-page site with a priced menu, photo galleries, customer reviews and an events showcase, plus order buttons that open WhatsApp with the message already written.",
    result:
      "Customers see every product, price and the 2–3 day pre-order window in one place, then order in a single tap over WhatsApp, with delivery or pickup across Kapar and Klang.",
    technologies: [
      "Responsive Web Design",
      "Scroll Animation",
      "Menu & Pricing",
      "WhatsApp Pre-Order",
      "Custom Domain",
    ],
    accent: "violet",
    metricValue: "1 tap",
    metricLabel: "from menu to WhatsApp order",
    logoUrl: "",
    coverImage: "/projects/beeha-bakes.webp",
    previewType: "web-dashboard",
    liveUrl: "https://beehabakes.elvexifysolution.online",
  },
];
