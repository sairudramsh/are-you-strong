import { describe, expect, it } from "vitest";
import { CHARACTERS, getCharacterBySlug } from "./characters";

describe("characters catalogue", () => {
  it("contains all 6 required characters from docs/SPEC.md", () => {
    expect(CHARACTERS).toHaveLength(6);
    expect(getCharacterBySlug("sung-jin-woo")?.difficulty).toBe("Intermediate");
    expect(getCharacterBySlug("baki-hanma")?.difficulty).toBe("Hard");
    expect(getCharacterBySlug("toji-fushiguro")?.difficulty).toBe("Hard");
    expect(getCharacterBySlug("saitama")?.difficulty).toBe("Beginner friendly");
    expect(getCharacterBySlug("roronoa-zoro")?.difficulty).toBe("Hard");
    expect(getCharacterBySlug("izuku-midoriya")?.difficulty).toBe("Intermediate");
  });

  it("ensures each character has a distinct weekly split and original artwork slot", () => {
    const splitSignatures = new Set(
      CHARACTERS.map((character) =>
        character.weeklySplit.map((day) => day.focus).join("|"),
      ),
    );
    expect(splitSignatures.size).toBe(CHARACTERS.length);
    for (const character of CHARACTERS) {
      expect(character.imagePath).toBeNull();
      expect(character.weeklySplit).toHaveLength(7);
      expect(character.awakeningLines.length).toBeGreaterThanOrEqual(3);
    }
  });
});
