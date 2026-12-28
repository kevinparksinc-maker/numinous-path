import { describe, expect, it } from "vitest";

import { buildUnifiedSynthesisContext, UNIFIED_SYNTHESIS_INSTRUCTION } from "../lib/unified-synthesis";
import { buildCompanionPrompt } from "../server/companion-prompt";
import { getKabbalahCard } from "../lib/kabbalah";
import { getChakraCrosswalkAudit, getChakraCardCorrespondence } from "../lib/chakra-crosswalk";
import type { ActiveReading } from "../shared/reading";

const reading: ActiveReading = {
  id: "unified-test",
  createdAt: "2026-12-27T00:00:00.000Z",
  method: "unified",
  spreadName: "Unified Oracle · Tarot-Centered Synthesis",
  intention: "What pattern is shaping this decision?",
  cards: [
    {
      position: "I Ching · Consultation-wide live cast",
      card: "Hexagram 5: Xu — Waiting\nPrimary pattern: 111010\nLine 1: 7 (yang, stable); Line 2: 6 (yin, changing); Line 3: 8 (yin, stable); Line 4: 7 (yang, stable); Line 5: 9 (yang, changing); Line 6: 7 (yang, stable)\nChanging lines: 2, 5\nOutcome: Hexagram 38: Kui — Opposition (110101)",
      reversed: false,
    },
    { position: "Tarot · Core condition", card: "Three of Wands", reversed: false },
    { position: "Tarot · Hidden influence", card: "The Fool", reversed: true },
    { position: "Tarot · Direction of movement", card: "Five of Cups", reversed: false },
  ],
  initialReading: "",
};

describe("Tarot-centered Unified Oracle synthesis", () => {
  it("activates mapped angels and hexagrams for every Tarot position", () => {
    const context = buildUnifiedSynthesisContext(reading);

    expect(context).toContain("TAROT POSITION COUNT: 3");
    expect(context).toContain("TAROT POSITION: Tarot · Core condition");
    expect(context).toContain("Mapped Shem angel: ");
    expect(context).toContain("Shem HaMephorash angel #");
    expect(context).toContain("Mapped King Wen hexagram: 46");
    expect(context).toContain("Mapped King Wen hexagram: 25");
    expect(context).toContain("Mapped King Wen hexagram: 59");
    expect(context).toContain("The Tarot archetype remains primary");
  });

  it("preserves the consultation-level live cast and each changing line", () => {
    const context = buildUnifiedSynthesisContext(reading);

    expect(context).toContain("LIVE CONSULTATION-LEVEL I CHING CAST");
    expect(context).toContain("Hexagram 5: Xu — Waiting");
    expect(context).toContain("Line 2: 6 (yin, changing)");
    expect(context).toContain("Line 5: 9 (yang, changing)");
    expect(context).toContain("Changing lines: 2, 5");
    expect(context).toContain("Outcome: Hexagram 38: Kui — Opposition");
    expect(context).toContain("mapped angel and mapped hexagram are deterministic Tarot crosswalk evidence");
    expect(context).toContain("live I Ching cast is an independent consultation-level event");
  });

  it("applies Nakshatra, decan, and Manzil overlays only to eligible Two–Ten Minor Arcana", () => {
    const context = buildUnifiedSynthesisContext(reading);

    expect(context).toContain("ELIGIBLE MINOR-ARCANA OVERLAYS");
    expect(context).toContain("Aries");
    expect(context).toContain("Nakshatra interval overlaps");
    expect(context).toContain("Arabic Manzil interval overlaps");
    expect(context).toContain("NAKSHATRA / DECAN / MANAZIL: Not applicable");
    expect(context).not.toContain("INDEPENDENTLY DRAWN NAKSHATRA");
    expect(context).not.toContain("No independent Nakshatra");
  });

  it("maps all 78 Tarot cards to a deterministic chakra lens and includes it in synthesis", () => {
    const audit = getChakraCrosswalkAudit();
    const context = buildUnifiedSynthesisContext(reading);
    expect(audit.tarotCards).toBe(78);
    expect(audit.uniqueTarotCards).toBe(78);
    expect(audit.mappedMajors).toBe(22);
    expect(audit.missingCards).toEqual([]);
    expect(audit.chakraCoverage).toHaveLength(7);
    expect(getChakraCardCorrespondence("The Fool")).toMatchObject({
      primary: "Crown",
      secondary: ["Root"],
      provenance: "numinous-interpretive-chakra-crosswalk",
    });
    expect(getChakraCardCorrespondence("Three of Wands")?.primary).toBe("Solar Plexus");
    expect(context).toContain("CHAKRA CORRESPONDENCE:");
    expect(context).toContain("Primary chakra: Solar Plexus / Manipura");
  });

  it("includes Kabbalah for all Tarot cards without applying it to the I Ching cast", () => {
    const context = buildUnifiedSynthesisContext(reading);

    expect(context).toContain("KABBALAH LAYER");
    expect(context).toContain("Aleph");
    expect(context).toContain("Keter ↔ Chokmah");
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

  it("instructs the Companion to preserve the distinction between mapped and live evidence", () => {
    expect(UNIFIED_SYNTHESIS_INSTRUCTION).toContain("Tarot is the shared 78-card backbone");
    expect(UNIFIED_SYNTHESIS_INSTRUCTION).toContain("six deliberate secondary placements");
    expect(UNIFIED_SYNTHESIS_INSTRUCTION).toContain("fourteen deliberate secondary placements");
    expect(UNIFIED_SYNTHESIS_INSTRUCTION).toContain("Never replace the live cast with a mapped hexagram");
    expect(UNIFIED_SYNTHESIS_INSTRUCTION).toContain("Do not draw an independent random Nakshatra");
    expect(UNIFIED_SYNTHESIS_INSTRUCTION).toContain("CHAKRA LAYER");
    expect(UNIFIED_SYNTHESIS_INSTRUCTION).toContain("not a medical or psychological diagnosis");
    expect(UNIFIED_SYNTHESIS_INSTRUCTION).toContain("fourteen internal reasoning functions remain in force");
    expect(UNIFIED_SYNTHESIS_INSTRUCTION).toContain("no report-style headings, bullets, numbered sections");
    expect(UNIFIED_SYNTHESIS_INSTRUCTION).toContain("not presented as universal historical attributions");
  });

  it("wires the complete Tarot-centered evidence register into the Companion prompt", () => {
    const prompt = buildCompanionPrompt(reading);

    expect(prompt).toContain("Tarot-centered Unified Oracle");
    expect(prompt).toContain("UNIFIED ORACLE — SYSTEM-SPECIFIC EVIDENCE ADDENDUM");
    expect(prompt).toContain("Mapped King Wen hexagram");
    expect(prompt).toContain("LIVE CONSULTATION-LEVEL I CHING CAST");
    expect(prompt).toContain("Changing lines: 2, 5");
  });
});
