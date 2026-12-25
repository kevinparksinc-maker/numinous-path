import { describe, expect, it } from "vitest";
import { buildTarotFallback } from "../lib/tarot-fallback";

describe("Tarot card-based fallback", () => {
  it("delivers a unified interpretation without artwork or a card-by-card catalogue", () => {
    const result = buildTarotFallback([
      { position: "What is known", card: "The Tower", reversed: false },
      { position: "What is hidden", card: "Nine of Cups", reversed: true },
      { position: "What must be done", card: "Ace of Swords", reversed: false },
    ], "How should I proceed?");
    expect(result).toContain("How should I proceed?");
    expect(result).toContain("The central message");
    expect(result).toContain("The direction ahead");
    expect(result).toContain("real-world evidence");
    expect(result).not.toMatch(/lightning|crown|figure|woman|man|horse|garden|vines|picture|image of/i);
    expect(result).not.toMatch(/The Tower|Nine of Cups|Ace of Swords/);
  });

  it("handles a ten-card spread without describing or naming individual cards", () => {
    const cards = Array.from({ length: 10 }, (_, index) => ({
      position: `Position ${index + 1}`,
      card: "Two of Wands",
      reversed: index % 2 === 0,
    }));
    const result = buildTarotFallback(cards, "");
    expect(result.length).toBeGreaterThan(300);
    expect(result).not.toContain("Two of Wands");
    expect(result).not.toMatch(/staff|globe|wall|landscape|artwork/i);
  });
});
