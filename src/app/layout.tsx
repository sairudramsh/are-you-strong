import type { Metadata, Viewport } from "next";
import { Inter, Orbitron, Permanent_Marker, Rajdhani } from "next/font/google";
import { Footer } from "@/components/Footer";
import { GlobalSoundEffects } from "@/components/GlobalSoundEffects";
import { MotionProvider } from "@/components/MotionProvider";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const orbitron = Orbitron({
  subsets: ["latin"],
  variable: "--font-orbitron",
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const rajdhani = Rajdhani({
  subsets: ["latin"],
  variable: "--font-rajdhani",
  weight: ["500", "600", "700"],
  display: "swap",
});

const permanentMarker = Permanent_Marker({
  subsets: ["latin"],
  variable: "--font-brush",
  weight: ["400"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "ARE YOU STRONG? (AYS) — Prove Yourself",
    template: "%s | ARE YOU STRONG? (AYS)",
  },
  description:
    "Anime-inspired, RPG-style fitness web app. Choose your character, accept your missions, and transform yourself with safety-first training and real-data progression.",
  keywords: [
    "fitness web app",
    "RPG fitness",
    "workout progression",
    "daily quests",
    "ARE YOU STRONG",
    "AYS",
  ],
};

export const viewport: Viewport = {
  themeColor: "#03060d",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${orbitron.variable} ${rajdhani.variable} ${permanentMarker.variable}`}
    >
      <body className="ays-backdrop ays-scanlines font-sans antialiased">
        <MotionProvider>
          <GlobalSoundEffects />
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:border focus:border-sky-400 focus:bg-[#050a16] focus:px-4 focus:py-2 focus:text-sm focus:text-sky-200"
          >
            Skip to main content
          </a>
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <main id="main-content" className="flex-1">
              {children}
            </main>
            <Footer />
          </div>
        </MotionProvider>
      </body>
    </html>
  );
}
