import { describe, expect, it } from "vitest";

import { buildCompanionPrompt } from "../server/companion-prompt";

describe("companion prompt", () => {
  const reading = {
    id: "reading-1",
    createdAt: "2026-08-20T00:00:00.000Z",
    method: "tarot" as const,
    spreadName: "Past · Present · Future",
    intention: "Should I make a large investment?",
    cards: [
      { position: "Past", card: "Two of Wands", reversed: false },
      { position: "Present", card: "The Sun", reversed: false },
      { position: "Future", card: "The Lovers", reversed: false },
    ],
    initialReading: "A test reading.",
  };

  it("preserves card positions, natural language, and high-stakes discernment", () => {
    const prompt = buildCompanionPrompt(reading);

    expect(prompt).toContain("Two of Wands");
    expect(prompt).toContain("Present: The Sun");
    expect(prompt).toContain("thoughtful conversation");
    expect(prompt).toContain("real-world evidence");
    expect(prompt).toContain("never present a card as permission");
    expect(prompt).not.toContain("Speak in first person as the God of the Bible");
  });

  it("includes computed spread evidence without inventing a dominant suit", () => {
    const prompt = buildCompanionPrompt(reading);

    expect(prompt).toContain("Spread evidence");
    expect(prompt).toContain("Major Arcana cards: The Sun, The Lovers");
    expect(prompt).toContain("No suit repeats in this spread.");
  });

  it("passes both lunar mansion overlays to the companion", () => {
    const lunar = {
      ...reading,
      method: "lunar" as const,
      cards: [{ position: "The matter", card: "Three of Wands", reversed: false }],
    };
    const prompt = buildCompanionPrompt(lunar);

    expect(prompt).toContain("LUNAR MANSION LAYER");
    expect(prompt).toContain("Bharani");
    expect(prompt).toContain("Manzil");
  });
});
