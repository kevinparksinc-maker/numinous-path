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

  it("preserves the divine first-person voice while requiring plain modern language", () => {
    const prompt = buildCompanionPrompt(reading);

    expect(prompt).toContain("Speak in first person as a wise, loving, discerning divine presence");
    expect(prompt).toContain("as though God is speaking personally to them");
    expect(prompt).toContain("simple, modern, natural, and immediately understandable");
    expect(prompt).toContain("If the user asks for simpler language, simplify the words immediately without dropping the divine voice or the underlying insight");
    expect(prompt).toContain("Do not replace it with a neutral Tarot reader");
  });

  it("preserves card positions, synthesis, and high-stakes discernment", () => {
    const prompt = buildCompanionPrompt(reading);

    expect(prompt).toContain("Two of Wands");
    expect(prompt).toContain("Present: The Sun");
    expect(prompt).toContain("Read the spread as one connected system");
    expect(prompt).toContain("NEVER describe card artwork or visual details");
    expect(prompt).toContain("Treat card identities, positions, reversals, astrology, decans, Nakshatras, Manzils, rulers, and all other correspondences as internal evidence");
    expect(prompt).toContain("Deliver the finished interpretation, not the construction process");
    expect(prompt).not.toContain("Mention a visual detail only when it makes the interpretation more precise");
    expect(prompt).toContain("real-world evidence");
    expect(prompt).toContain("never present a card as a command");
  });

  it("includes computed spread evidence without inventing a dominant suit", () => {
    const prompt = buildCompanionPrompt(reading);

    expect(prompt).toContain("Spread evidence");
    expect(prompt).toContain("Major Arcana cards: The Sun, The Lovers");
    expect(prompt).toContain("No suit repeats in this spread.");
  });

  it("uses the same plain-language depth contract for I Ching readings", () => {
    const iching = {
      ...reading,
      method: "iching" as const,
      spreadName: "One changing address",
      cards: [{ position: "Present address", card: "Waiting", reversed: false }],
    };
    const prompt = buildCompanionPrompt(iching);

    expect(prompt).toContain("Method: I Ching");
    expect(prompt).toContain("Use the complete cast internally to understand the present condition and the direction of change");
    expect(prompt).toContain("Do not recite hexagram numbers or names, list the six line values, explain coin arithmetic");
    expect(prompt).toContain("do not apply Tarot suit or Major Arcana statistics");
  });

  it("passes both lunar mansion overlays to the companion", () => {
    const lunar = {
      ...reading,
      method: "lunar" as const,
      cards: [{ position: "The matter", card: "Three of Wands", reversed: false }],
    };
    const prompt = buildCompanionPrompt(lunar);

    expect(prompt).toContain("LUNAR MANSION LAYER");
    expect(prompt).toContain("as internal evidence only");
    expect(prompt).toContain("Do not speak the names of the signs, decans, rulers, Nakshatras, or Manzils");
    expect(prompt).toContain("Bharani");
    expect(prompt).toContain("Manzil");
  });
});
