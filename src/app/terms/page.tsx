import type { Metadata } from "next";
import { HoloPanel } from "@/components/HoloPanel";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Eligibility, health disclaimers, game progression meaning, and third-party intellectual property notices for ARE YOU STRONG? (AYS).",
};

const SECTIONS = [
  {
    title: "1. Eligibility (18+)",
    body: "ARE YOU STRONG? (AYS) is intended for adults aged 18 and older. By using this application, you confirm that you meet the minimum age requirement.",
  },
  {
    title: "2. Not Medical Advice",
    body: "AYS provides general, deterministic fitness and nutrition planning estimates for educational and motivational purposes only. It is not a medical service, licensed physiotherapy tool, or clinical dietetic prescription. Always seek qualified medical clearance if you experience chest pain, fainting, heart/blood-pressure conditions, pregnancy, injuries, or have been advised against exercise.",
  },
  {
    title: "3. Safe Training & No Punishment Policy",
    body: "Pain flags immediately halt automated progression. Rest days and logged illness are never penalised. AYS never recommends extreme calorie deficits, food restriction, lost sleep, or extra punishment exercise.",
  },
  {
    title: "4. Game Ranks & Self-Reported Milestones",
    body: "XP, levels, streaks, and Ranks (E through S) measure consistency and engagement inside AYS. They are not real-world fitness certifications or competitive rankings. Strength milestones are self-reported and validated only for plausibility.",
  },
  {
    title: "5. Nutrition Estimates",
    body: "Meal plan calorie and macronutrient figures are approximations derived from reference food composition tables and may vary by brand, cooking method, and portion size.",
  },
  {
    title: "6. Third-Party IP & Non-Affiliation Notice",
    body: "AYS is an independent project and is not affiliated with, endorsed by, or sponsored by any anime studio, publisher, or copyright holder. All artwork emblems displayed in this app are original geometric designs. Before any public or commercial launch, the project owner is responsible for reviewing character name usage and applicable intellectual property rules.",
  },
] as const;

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <p className="font-hud text-xs font-bold uppercase tracking-[0.28em] text-purple-300">
        Legal Documentation
      </p>
      <h1 className="holo-glow-text mt-2 font-display text-3xl font-extrabold uppercase tracking-[0.06em] text-[#eef6ff] sm:text-4xl">
        Terms of Service
      </h1>
      <p className="mt-3 text-xs font-mono text-slate-400">
        Last updated: Phase 1 baseline · Draft for owner legal review prior to public launch.
      </p>

      <div className="mt-8 space-y-5">
        {SECTIONS.map((section) => (
          <HoloPanel key={section.title} className="p-6">
            <h2 className="font-display text-sm font-bold uppercase tracking-[0.08em] text-purple-200">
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
