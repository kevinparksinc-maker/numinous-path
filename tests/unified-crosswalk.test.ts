import { describe, expect, it } from "vitest";
import {
  getUnifiedCardCorrespondence,
  getUnifiedCrosswalkAudit,
  getUnifiedCrosswalkNote,
  UNIFIED_TAROT_CROSSWALK,
} from "../lib/unified-crosswalk";

describe("Tarot-centered Unified Oracle crosswalk", () => {
  it("covers all 78 Tarot cards with all 72 Shem angels and exactly six additional placements", () => {
    const audit = getUnifiedCrosswalkAudit();
    expect(audit.tarotCards).toBe(78);
    expect(audit.uniqueTarotCards).toBe(78);
    expect(audit.uniqueAngels).toBe(72);
    expect(audit.angelPlacements).toBe(78);
    expect(audit.repeatedAngelPlacements).toBe(6);
    expect(audit.missingAngels).toEqual([]);
  });

  it("covers all 64 King Wen hexagrams with exactly fourteen additional placements", () => {
    const audit = getUnifiedCrosswalkAudit();
    expect(audit.uniqueHexagrams).toBe(64);
    expect(audit.hexagramPlacements).toBe(78);
    expect(audit.repeatedHexagramPlacements).toBe(14);
    expect(audit.missingHexagrams).toEqual([]);
  });

  it("gives every Tarot card one deterministic angel and one deterministic hexagram", () => {
    expect(UNIFIED_TAROT_CROSSWALK).toHaveLength(78);
    for (const card of UNIFIED_TAROT_CROSSWALK) {
      expect(card.angelThemes.length).toBeGreaterThan(0);
      expect(card.rationale.length).toBeGreaterThan(30);
      expect(getUnifiedCardCorrespondence(card.card)).toMatchObject({
        card: card.card,
        angelNumber: card.angelNumber,
        angelName: card.angelName,
        hexagramNumber: card.hexagramNumber,
        hexagramName: card.hexagramName,
        provenance: "numinous-interpretive-crosswalk",
      });
    }
    expect(getUnifiedCardCorrespondence("not a Tarot card")).toBeNull();
  });

  it("documents why the six angel bridges repeat", () => {
    const repeated = UNIFIED_TAROT_CROSSWALK.filter((entry) => entry.angelRepeat);
    expect(new Set(repeated.map((entry) => entry.angelNumber)).size).toBe(6);
    for (const entry of repeated) {
      expect(getUnifiedCrosswalkNote(entry.card)).not.toContain("No Tarot crosswalk");
      expect(getUnifiedCrosswalkNote(entry.card).length).toBeGreaterThan(30);
    }
  });

  it("labels the associations as Numinous interpretive mappings, not universal doctrine", () => {
    expect(UNIFIED_TAROT_CROSSWALK.every((entry) => entry.provenance === "numinous-interpretive-crosswalk")).toBe(true);
    expect(getUnifiedCrosswalkNote("The Fool")).toContain("The Tarot archetype remains primary");
  });
});
