import { describe, expect, it } from "vitest";

import { buildKabbalahContext, getKabbalahCard } from "../lib/kabbalah";

describe("Kabbalah correspondence layer", () => {
  it("maps Major Arcana to the 22 Hermetic paths", () => {
    expect(getKabbalahCard("The Fool")).toMatchObject({
      layer: "path",
      hebrewLetter: "Aleph",
      connection: "Keter ↔ Chokmah",
    });
    expect(getKabbalahCard("The World")?.hebrewLetter).toBe("Tav");
  });

  it("maps numbered Minor Arcana to Sephiroth and suit-worlds", () => {
    expect(getKabbalahCard("Six of Cups")).toMatchObject({
      layer: "sephirah",
      sephirah: "Tiphareth",
      world: "Briah (Creation)",
    });
    expect(getKabbalahCard("Ten of Pentacles")?.sephirah).toBe("Malkuth");
  });

  it("includes court-card elemental modes and respects unknown symbols", () => {
    expect(getKabbalahCard("Queen of Swords")?.connection).toContain("Water");
    expect(getKabbalahCard("I Ching Hexagram 11")).toBeNull();
  });

  it("builds a spread-level synthesis context without turning it into a card glossary", () => {
    const context = buildKabbalahContext([
      { position: "Root", card: "The Hermit", reversed: false },
      { position: "Outcome", card: "Six of Cups", reversed: true },
    ]);
    expect(context).toContain("Chesed ↔ Tiphareth");
    expect(context).toContain("Tiphareth, Briah (Creation)");
    expect(context).toContain("Synthesize repeated Sephiroth");
    expect(context).toContain("not a claim that every Jewish Kabbalistic tradition");
  });
});
