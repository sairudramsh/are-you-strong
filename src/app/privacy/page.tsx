import type { Metadata } from "next";
import { HoloPanel } from "@/components/HoloPanel";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How ARE YOU STRONG? (AYS) handles account information, health screening consent, progress photos, data export, and account deletion.",
};

const SECTIONS = [
  {
    title: "1. Current Build Status",
    body: "This Phase 1 release of ARE YOU STRONG? (AYS) is a static public preview and does not collect, store, or transmit personal or health data. The only local browser storage used is an optional toggle for sound effects (disabled by default).",
  },
  {
    title: "2. Data Collected Once Auth Launches (Phase 2+)",
    body: "When Supabase authentication and database persistence are enabled, AYS will store account credentials (managed by Supabase Auth), profile details, fitness goals, workout and meal logs, timezone/deadline settings, and — only with explicit consent — optional health screening answers, injury/limitation notes, and private progress photos.",
  },
  {
    title: "3. Health Data Consent & Access Limits",
    body: "Health screening answers and injury notes are collected strictly to filter unsafe exercises and surface medical clearance guidance. Administrators can view aggregate platform analytics only — never individual health records or private progress photos.",
  },
  {
    title: "4. Storage Security & Row Level Security",
    body: "Every user-owned database table uses Supabase Row Level Security (RLS) so signed-in users can read only their own records. XP, streaks, achievements, penalties, roles, and quest status are written exclusively by server-side code. Progress photos live in a private bucket served through short-lived signed URLs.",
  },
  {
    title: "5. Export & Account Deletion",
    body: "Once Phase 7 ships, you will be able to export all your records as CSV or JSON and permanently delete your account, including database rows, stored photos, and authentication credentials, via a confirmed server-side route.",
  },
  {
    title: "6. Third-Party Services",
    body: "In production, AYS will use Supabase for authentication, database, and private storage, and Vercel for web hosting. Secrets and service-role keys are stored strictly in server environment variables and never exposed to the browser.",
  },
] as const;

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <p className="font-hud text-xs font-bold uppercase tracking-[0.28em] text-sky-300">
        Legal Documentation
      </p>
      <h1 className="holo-glow-text mt-2 font-display text-3xl font-extrabold uppercase tracking-[0.06em] text-[#eef6ff] sm:text-4xl">
        Privacy Policy
      </h1>
      <p className="mt-3 text-xs font-mono text-slate-400">
        Last updated: Phase 1 baseline · Draft for owner legal review prior to public launch.
      </p>

      <div className="mt-8 space-y-5">
        {SECTIONS.map((section) => (
          <HoloPanel key={section.title} className="p-6">
            <h2 className="font-display text-sm font-bold uppercase tracking-[0.08em] text-sky-200">
              {section.title}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
              {section.body}
            </p>
          </HoloPanel>
        ))}
      </div>
    </div>
  );
}
