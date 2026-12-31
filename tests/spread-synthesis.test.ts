import { describe, expect, it } from "vitest";
import type { ActiveReading } from "../shared/reading";
import { buildSpreadSynthesisContext } from "../lib/spread-synthesis";

const makeReading = (cards: ActiveReading["cards"]): ActiveReading => ({
  id: "test-reading",
  createdAt: "2026-12-24T00:00:00.000Z",
  method: "tarot",
  spreadName: "Celtic Cross",
  intention: "How should I approach the next stage of my project?",
  cards,
  initialReading: "",
});

describe("spread synthesis evidence", () => {
  it("reports verifiable suit, rank, Major Arcana, position, and reversal patterns", () => {
    const context = buildSpreadSynthesisContext(makeReading([
      { position: "The heart of it", card: "Nine of Pentacles", reversed: false },
      { position: "What crosses it", card: "Eight of Wands", reversed: false },
      { position: "What is beneath", card: "Queen of Swords", reversed: true },
      { position: "What is behind", card: "Three of Pentacles", reversed: false },
      { position: "Where it is leading", card: "The Fool", reversed: false },
    ]));

    expect(context).toContain("Card count: 5");
    expect(context).toContain("Positions in supplied order:");
    expect(context).toContain("Major Arcana cards: The Fool");
    expect(context).toContain("Repeated suits: Pentacles (2)");
    expect(context).toContain("Reversed cards: 1 of 5");
  });

  it("does not invent a dominant suit when no suit repeats", () => {
    const context = buildSpreadSynthesisContext(makeReading([
      { position: "One", card: "Two of Wands", reversed: false },
      { position: "Two", card: "Three of Cups", reversed: false },
      { position: "Three", card: "Four of Swords", reversed: false },
    ]));

    expect(context).toContain("No suit repeats in this spread.");
    expect(context).not.toContain("Most represented suit:");
    expect(context).not.toContain("Suit pattern is tied:");
  });

  it("does not apply Tarot suit statistics to I Ching readings", () => {
    const reading = { ...makeReading([{ position: "Present", card: "Waiting", reversed: false }]), method: "iching" as const };
    const context = buildSpreadSynthesisContext(reading);

    expect(context).toContain("do not apply Tarot suit");
    expect(context).not.toContain("Major Arcana cards:");
  });
  it("keeps Shem angels distinct from supplementary archangels without exposing deck metadata", () => {
    const context = buildSpreadSynthesisContext({
      ...makeReading([
        { position: "Core message", card: "Vehuiah", reversed: false },
        { position: "Additional influence", card: "Michael", reversed: false },
      ]),
      method: "angelic",
    });
    expect(context).toContain("This is Angelic Wisdom");
    expect(context).toContain("Shem angel names: Vehuiah");
    expect(context).toContain("Supplementary archangel names: Michael");
    expect(context).toContain("Keep the two traditions distinct");
    expect(context).not.toMatch(/angel #|choir|group [1-9]|catalog metadata|Major Arcana cards:/i);
  });

});
