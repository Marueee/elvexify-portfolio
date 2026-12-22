import type { Metadata } from "next";
import { Geist, Geist_Mono, Space_Grotesk } from "next/font/google";
import { REVEAL_SCRIPT } from "@/components/shared/Reveal";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const SITE_URL = "https://elvexify.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Elvexify — Software Solutions & Digital Engineering",
    template: "%s — Elvexify",
  },
  description:
    "Elvexify builds modern software solutions, web applications, digital platforms and business automation systems. We engineer solutions, not just software.",
  keywords: [
    "software engineering",
    "custom software development",
    "web application development",
    "mobile app development",
    "business process automation",
    "system integration",
    "UI/UX design",
    "data dashboards",
    "software solutions company",
  ],
  authors: [{ name: "Elvexify" }],
  creator: "Elvexify",
  applicationName: "Elvexify",
  alternates: { canonical: SITE_URL },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/logo/favicon-32x32.png", type: "image/png", sizes: "32x32" },
      { url: "/logo/favicon-16x16.png", type: "image/png", sizes: "16x16" },
      { url: "/logo/elvexify-icon-square.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/logo/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "Elvexify",
    title: "Elvexify — Software Solutions & Digital Engineering",
    description:
      "Elevate Ideas. Engineer Possibilities. Elvexify builds modern digital solutions that turn complex business challenges into scalable, intelligent software.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Elvexify — Software Solutions & Digital Engineering",
    description:
      "Elevate Ideas. Engineer Possibilities. We engineer solutions, not just software.",
    creator: "@elvexify",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  category: "technology",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className="h-full"
      // suppressHydrationWarning is the React 17/18 compat prop that
      // prevents hydration warnings for expected mismatches (like the
      // no-FOUC script adding `light` class before React hydrates).
      suppressHydrationWarning
    >
      <body className={`${geistSans.variable} ${geistMono.variable} ${spaceGrotesk.variable} min-h-full bg-base text-ink antialiased font-sans selection:bg-electric/30 selection:text-white`}>
        {/* Set theme + mark JS as available BEFORE paint to avoid flash.
            Light is default; `.light` on <html> switches to light mode.
            Choice persisted in localStorage ('elvexify-theme'); falls back to
            the OS prefers-color-scheme on first visit. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var t=localStorage.getItem('elvexify-theme');var m=window.matchMedia('(prefers-color-scheme: dark)').matches;if(t==='light'||(!t&&!m)){document.documentElement.classList.add('light');}}catch(e){}document.documentElement.classList.add('js');" +
              // An app script that fails to load (dropped mobile connection) would leave
              // the motion styles waiting forever: fall back to the plain, readable page.
              "addEventListener('error',function(e){var d=document.documentElement,s=e.target;if(s&&s.tagName==='SCRIPT'&&!('ready' in d.dataset)){d.classList.remove('js');}},true);",
          }}
        />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-electric focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
        >
          Skip to content
        </a>
        {children}
        <script dangerouslySetInnerHTML={{ __html: REVEAL_SCRIPT }} />
      </body>
    </html>
  );
}
