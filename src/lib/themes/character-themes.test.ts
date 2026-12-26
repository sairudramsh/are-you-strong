import { describe, expect, it } from "vitest";
import { ALL_CHARACTERS } from "@/lib/characters";
import {
  ALL_DASHBOARD_THEMES,
  CHARACTER_DASHBOARD_THEMES,
  getCharacterDashboardTheme,
} from "./character-themes";

describe("character dashboard theme engine", () => {
  it("defines unique dashboard themes for all 14 characters", () => {
    expect(ALL_DASHBOARD_THEMES).toHaveLength(14);
    expect(ALL_CHARACTERS).toHaveLength(14);

    const maleCount = ALL_DASHBOARD_THEMES.filter((t) => t.gender === "male").length;
    const femaleCount = ALL_DASHBOARD_THEMES.filter((t) => t.gender === "female").length;
    expect(maleCount).toBe(6);
    expect(femaleCount).toBe(8);

    for (const character of ALL_CHARACTERS) {
      const theme = CHARACTER_DASHBOARD_THEMES[character.slug];
      expect(theme).toBeDefined();
      expect(theme.name.length).toBeGreaterThan(2);
      expect(theme.dashboardTitle.length).toBeGreaterThan(2);
      expect(theme.programmeLabel.length).toBeGreaterThan(4);
      expect(theme.motivationalMessage.length).toBeGreaterThan(5);
      expect(theme.characterArtwork).toBe(`/images/characters/${character.slug}.png`);
      expect(theme.primaryHex).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  it("assigns distinct effect types, backdrops, and surface patterns across characters", () => {
    const effectTypes = new Set(ALL_DASHBOARD_THEMES.map((t) => t.effectType));
    const patterns = new Set(ALL_DASHBOARD_THEMES.map((t) => t.surfacePattern));
    const backdrops = new Set(ALL_DASHBOARD_THEMES.map((t) => t.backdropCss));
    const labels = new Set(ALL_DASHBOARD_THEMES.map((t) => t.programmeLabel));

    expect(effectTypes.size).toBe(14);
    expect(patterns.size).toBe(14);
    expect(backdrops.size).toBe(14);
    expect(labels.size).toBe(14);
  });

  it("falls back safely to Sung Jin-Woo theme for unknown or missing slugs", () => {
    expect(getCharacterDashboardTheme(null).slug).toBe("sung-jin-woo");
    expect(getCharacterDashboardTheme(undefined).slug).toBe("sung-jin-woo");
    expect(getCharacterDashboardTheme("nonexistent-hero").slug).toBe("sung-jin-woo");
    expect(getCharacterDashboardTheme("mikasa-ackerman").slug).toBe("mikasa-ackerman");
  });
});
