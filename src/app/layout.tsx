import type { Metadata, Viewport } from "next";
import { Instrument_Serif, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { ThemeProvider } from "@/components/ThemeProvider";
import { LoadingScreen } from "@/components/LoadingScreen";
import { SmoothScroll } from "@/components/SmoothScroll";
import { PROFILE } from "@/data/portfolio";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0a0c10" },
    { media: "(prefers-color-scheme: light)", color: "#f6f4ef" },
  ],
};

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${PROFILE.displayName} — Senior Backend & Full-Stack Software Engineer`,
  description: PROFILE.heroSummary,
  keywords: [
    "Malik Nasser Sayed Ahmed",
    "Malik Sayed Ahmed",
    "Senior Backend Developer",
    "Full-Stack Software Engineer",
    "Laravel Developer Abu Dhabi",
    "PHP",
    "REST APIs",
    "AWS Lambda",
    "AI Integrations",
    "IoT Systems Engineer",
  ],
  authors: [{ name: PROFILE.fullName, url: PROFILE.linkedinUrl }],
  creator: PROFILE.fullName,
  openGraph: {
    type: "website",
    locale: "en_US",
    title: `${PROFILE.displayName} — Senior Backend & Full-Stack Software Engineer`,
    description: PROFILE.heroSummary,
    siteName: PROFILE.displayName,
    images: [
      {
        url: PROFILE.portraitPath,
        width: 960,
        height: 1280,
        alt: `${PROFILE.fullName} — Studio Portrait`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${PROFILE.displayName} — Software Engineer`,
    description: PROFILE.heroSummary,
    images: [PROFILE.portraitPath],
  },
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('malik-portfolio-theme');
    var theme = (stored === 'light' || stored === 'dark') ? stored : 'dark';
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {
    document.documentElement.classList.add('dark');
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark ${jakarta.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen antialiased">
        <ThemeProvider>
          <LoadingScreen />
          <SmoothScroll />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
