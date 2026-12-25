import { describe, expect, it } from "vitest";
import { CHARACTERS, getCharacterBySlug } from "./characters";

describe("characters catalogue", () => {
  it("contains all 6 required characters with exact accent colors from specs", () => {
    expect(CHARACTERS).toHaveLength(6);
    expect(getCharacterBySlug("sung-jin-woo")?.accentHex).toBe("#a855f7");
    expect(getCharacterBySlug("baki-hanma")?.accentHex).toBe("#f43f5e");
    expect(getCharacterBySlug("toji-fushiguro")?.accentHex).toBe("#6366f1");
    expect(getCharacterBySlug("saitama")?.accentHex).toBe("#facc15");
    expect(getCharacterBySlug("roronoa-zoro")?.accentHex).toBe("#10b981");
    expect(getCharacterBySlug("izuku-midoriya")?.accentHex).toBe("#06b6d4");
  });

  it("ensures each character has a distinct weekly split, 4 profile attributes, and unique artwork slot", () => {
    const splitSignatures = new Set(
      CHARACTERS.map((character) =>
        character.weeklySplit.map((day) => day.focus).join("|"),
      ),
    );
    const artworkPaths = new Set(CHARACTERS.map((c) => c.artworkPath));

    expect(splitSignatures.size).toBe(CHARACTERS.length);
    expect(artworkPaths.size).toBe(CHARACTERS.length);

    for (const character of CHARACTERS) {
      expect(character.imagePath).toBe(`/images/characters/${character.slug}.png`);
      expect(character.weeklySplit).toHaveLength(7);
      expect(character.profileAttributes).toHaveLength(4);
      expect(character.awakeningLines.length).toBeGreaterThanOrEqual(3);
      expect(["Beginner", "Intermediate", "Advanced"]).toContain(
        character.programmeDifficulty,
      );
    }
  });
});
