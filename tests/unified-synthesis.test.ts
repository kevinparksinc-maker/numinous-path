import { describe, expect, it } from "vitest";

import { buildUnifiedSynthesisContext, UNIFIED_SYNTHESIS_INSTRUCTION } from "../lib/unified-synthesis";
import { buildCompanionPrompt } from "../server/companion-prompt";
import { getKabbalahCard } from "../lib/kabbalah";
import type { ActiveReading, CardSelection } from "../shared/reading";

const tarotCards: CardSelection[] = [
  { position: "Tarot · Core condition", card: "Three of Wands", reversed: false, ichingLine: { state: "stable-yang", yang: true, changing: false, group: 1, position: 1 } },
  { position: "Tarot · Root", card: "The Fool", reversed: true, ichingLine: { state: "stable-yang", yang: true, changing: false, group: 1, position: 2 } },
  { position: "Tarot · Hidden influence", card: "Five of Cups", reversed: false, ichingLine: { state: "stable-yin", yang: false, changing: false, group: 1, position: 3 } },
  { position: "Tarot · Challenge", card: "Two of Wands", reversed: false, ichingLine: { state: "changing-yang", yang: true, changing: true, group: 1, position: 4 } },
  { position: "Tarot · Resource", card: "Three of Cups", reversed: false, ichingLine: { state: "stable-yin", yang: false, changing: false, group: 1, position: 5 } },
  { position: "Tarot · Direction", card: "Four of Swords", reversed: false, ichingLine: { state: "changing-yin", yang: false, changing: true, group: 1, position: 6 } },
];

const reading: ActiveReading = {
  id: "unified-test",
  createdAt: "2026-12-27T00:00:00.000Z",
  method: "unified",
  spreadName: "Unified Hermetic Hexagram",
  spreadDescription: "Six positions form one I Ching hexagram through the cards.",
  intention: "What pattern is shaping this decision?",
  cards: tarotCards,
  initialReading: "",
};

describe("Hermetic Tarot-centered Unified Oracle synthesis", () => {
  it("activates the day/night Shem pair for eligible decanic Minor Arcana", () => {
    const context = buildUnifiedSynthesisContext(reading);

    expect(context).toContain("TAROT POSITION COUNT: 6");
    expect(context).toContain("Tarot · Core condition: Three of Wands");
    expect(context).toContain("Hermetic decan: Aries decan 2");
    expect(context).toContain("Sitael (#3");
    expect(context).toContain("Elemiah (#4");
    expect(context).toContain("Vehuiah (#1");
    expect(context).toContain("Jeliel (#2");
    expect(context).toContain("No 36-decan Shem pair is assigned to this card");
  });

  it("forms a complete hexagram from six Tarot-generated lines and derives its relating figure", () => {
    const context = buildUnifiedSynthesisContext(reading);

    expect(context).toContain("I CHING GROUP 1: Hexagram");
    expect(context).toContain("changing lines: 4, 6");
    expect(context).toContain("relating hexagram:");
    expect(context).toContain("I Ching line: changing-yang");
    expect(context).toContain("I Ching line: changing-yin");
    expect(context).not.toContain("LIVE CONSULTATION-LEVEL I CHING CAST");
  });

  it("preserves Nakshatra, decan, and Manzil overlays alongside Hermetic correspondences", () => {
    const context = buildUnifiedSynthesisContext(reading);
    expect(context).toContain("Eligible astrological overlays:");
    expect(context).toContain("Nakshatra overlaps:");
    expect(context).toContain("Arabic Manzil overlaps:");
    expect(UNIFIED_SYNTHESIS_INSTRUCTION).toContain("KABBALAH AND OTHER ELIGIBLE OVERLAYS");
    expect(UNIFIED_SYNTHESIS_INSTRUCTION).toContain("Nakshatra, decan, astrology, and Arabic Manzil overlays");
    expect(UNIFIED_SYNTHESIS_INSTRUCTION).not.toContain("chakra");
  });

  it("includes Hermetic Kabbalah for Tarot cards and keeps it separate from the I Ching", () => {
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

  it("instructs the Companion to preserve the Hermetic foundation and six/twelve-card line structure", () => {
    expect(UNIFIED_SYNTHESIS_INSTRUCTION).toContain("HERMETIC TAROT AS THE FOUNDATION");
    expect(UNIFIED_SYNTHESIS_INSTRUCTION).toContain("THE 72 SHEM ANGELS");
    expect(UNIFIED_SYNTHESIS_INSTRUCTION).toContain("Six Tarot cards form one complete six-line hexagram");
    expect(UNIFIED_SYNTHESIS_INSTRUCTION).toContain("Twelve cards form two separate hexagrams");
    expect(UNIFIED_SYNTHESIS_INSTRUCTION).toContain("fourteen internal reasoning functions remain in force");
    expect(UNIFIED_SYNTHESIS_INSTRUCTION).toContain("Do not use the former one-card-to-one-hexagram crosswalk");
    expect(UNIFIED_SYNTHESIS_INSTRUCTION).toContain("Deliver one continuous, natural Numinous interpretation");
  });

  it("wires the Hermetic evidence register into the Companion prompt", () => {
    const prompt = buildCompanionPrompt(reading);

    expect(prompt).toContain("Hermetic Tarot-centered Unified Oracle");
    expect(prompt).toContain("UNIFIED ORACLE — HERMETIC TAROT FOUNDATION");
    expect(prompt).toContain("Hermetic day/night Shem angels");
    expect(prompt).toContain("dice-generated I Ching line");
    expect(prompt).toContain("I CHING GROUP 1");
  });
});
