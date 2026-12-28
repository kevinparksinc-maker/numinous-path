import { describe, expect, it } from "vitest";

import { buildUnifiedSynthesisContext, UNIFIED_SYNTHESIS_INSTRUCTION } from "../lib/unified-synthesis";
import { buildCompanionPrompt } from "../server/companion-prompt";
import { getKabbalahCard } from "../lib/kabbalah";
import type { ActiveReading } from "../shared/reading";

const reading: ActiveReading = {
  id: "unified-test",
  createdAt: "2026-12-27T00:00:00.000Z",
  method: "unified",
  spreadName: "Unified Oracle · Seven-Layer Synthesis",
  intention: "What pattern is shaping this decision?",
  cards: [
    {
      position: "I Ching · Present condition and change",
      card: "Hexagram 5: Xu — Waiting\nPrimary pattern: 111010\nChanging lines: 2, 5\nOutcome: Hexagram 38: Kui — Opposition",
      reversed: false,
    },
    { position: "Angelic Wisdom · Guiding influence", card: "Vehuiah", reversed: false },
    { position: "Nakshatra · Underlying pattern", card: "Ashwini", reversed: false },
    { position: "Tarot · Lived expression", card: "Three of Wands", reversed: false },
  ],
  initialReading: "",
};

describe("Unified Oracle seven-layer evidence synthesis", () => {
  it("passes four independent witnesses and the available derived correspondence lenses", () => {
    const context = buildUnifiedSynthesisContext(reading);

    expect(context).toContain("Hexagram 5: Xu — Waiting");
    expect(context).toContain("Shem HaMephorash angel #1");
    expect(context).toContain("INDEPENDENTLY DRAWN NAKSHATRA: Ashwini");
    expect(context).toContain("TAROT: Three of Wands");
    expect(context).toContain("ASTROLOGY AND DECAN");
    expect(context).toContain("Aries");
    expect(context).toContain("NAKSHATRA INTERVAL OVERLAYS");
    expect(context).toContain("ARABIC MANAZIL INTERVAL OVERLAYS");
    expect(context).toContain("KABBALAH LAYER");
    expect(context).toContain("Binah");
    expect(context).toContain("Atziluth (Emanation)");
    expect(context).toContain("Independent draw completeness: 4 of 4");
  });

  it("does not invent decan overlays for a Major Arcana card while retaining its Kabbalah path", () => {
    const context = buildUnifiedSynthesisContext({
      ...reading,
      cards: reading.cards.map((entry) =>
        entry.position.startsWith("Tarot") ? { ...entry, card: "The Fool" } : entry
      ),
    });

    expect(context).toContain("No numbered-minor decan mapping applies");
    expect(context).toContain("KABBALAH LAYER");
    expect(context).toContain("Aleph");
    expect(context).toContain("Keter ↔ Chokmah");
  });

  it("instructs the interpreter to distinguish independent draws from derived correspondences", () => {
    expect(UNIFIED_SYNTHESIS_INSTRUCTION).toContain("UNIFIED SEVEN-LAYER SYNTHESIS");
    expect(UNIFIED_SYNTHESIS_INSTRUCTION).toContain("Distinguish direct draws from calculated correspondence lenses");
    expect(UNIFIED_SYNTHESIS_INSTRUCTION).toContain("Do not present it as universal Jewish doctrine");
  });

  it("wires the complete evidence register into the companion prompt", () => {
    const prompt = buildCompanionPrompt(reading);

    expect(prompt).toContain("Unified Oracle");
    expect(prompt).toContain("UNIFIED SEVEN-LAYER SYNTHESIS");
    expect(prompt).toContain("ASTROLOGY AND DECAN");
    expect(prompt).toContain("ARABIC MANAZIL INTERVAL OVERLAYS");
    expect(prompt).toContain("KABBALAH LAYER");
    expect(prompt).toContain("Hexagram 5: Xu — Waiting");
  });
  it("keeps Hermetic Tarot correspondences distinct from non-Tarot symbols", () => {
    expect(getKabbalahCard("The World")).toMatchObject({
      layer: "path",
      hebrewLetter: "Tav",
      connection: "Yesod ↔ Malkuth",
    });
    expect(getKabbalahCard("Six of Cups")).toMatchObject({
      layer: "sephirah",
      sephirah: "Tiphareth",
      world: "Briah (Creation)",
    });
    expect(getKabbalahCard("Queen of Swords")?.connection).toContain("Water");
    expect(getKabbalahCard("Hexagram 11")).toBeNull();
  });

});
