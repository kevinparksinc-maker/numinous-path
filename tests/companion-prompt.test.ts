import { describe, expect, it } from "vitest";

import { buildCompanionPrompt } from "../server/companion-prompt";

describe("companion prompt", () => {
  const reading = {
    id: "reading-1",
    createdAt: "2026-08-20T00:00:00.000Z",
    method: "tarot" as const,
    spreadName: "Three Card",
    intention: "San Diego vs UNLV. Who wins in energy?",
    cards: [
      { position: "What is known", card: "Seven of Pentacles", reversed: true },
      { position: "What is hidden", card: "Six of Wands", reversed: false },
      { position: "What must be done", card: "Seven of Wands", reversed: true },
    ],
    initialReading: "The hidden Six of Wands suggests a victorious current, but the side it describes is not yet established by the spread alone.",
  };

  it("preserves the divine first-person voice and plain-language depth", () => {
    const prompt = buildCompanionPrompt(reading);

    expect(prompt).toContain("Speak directly in the first person as a loving, wise, discerning divine presence");
    expect(prompt).toContain("as though God is speaking personally to the reader");
    expect(prompt).toContain("Use simple, modern, everyday words. Keep the meaning deep and the explanation fully developed.");
    expect(prompt).toContain("Simple language must never mean shallow answers");
    expect(prompt).toContain("You are not a guide, tarot reader, narrator, preacher, or ordinary chatbot explaining what God might say.");
  });

  it("keeps the spread positions connected without inventing a team assignment", () => {
    const prompt = buildCompanionPrompt(reading);

    expect(prompt).toContain("Read the spread as one connected message");
    expect(prompt).toContain("Respect the exact meaning of each position");
    expect(prompt).toContain("Do not assign a card to one person, team, side, or outcome unless the spread positions or reader's framing establish that connection.");
    expect(prompt).toContain("If the spread does not clearly favor one side or outcome, say so plainly.");
  });

  it("keeps the first interpretation stable when new facts or preferences are supplied", () => {
    const prompt = buildCompanionPrompt(reading);

    expect(prompt).toContain("The initial reading is the anchor for the active spread");
    expect(prompt).toContain("Never bend or reverse an interpretation merely to agree with the reader's newly revealed opinion");
    expect(prompt).toContain("A reader's decision to bet on or favor an outcome is not evidence");
    expect(prompt).toContain("EXISTING INITIAL READING — INTERPRETIVE ANCHOR");
    expect(prompt).toContain("preserve its core meaning in follow-ups");
  });

  it("separates symbolic interpretation from real-world evidence", () => {
    const prompt = buildCompanionPrompt(reading);

    expect(prompt).toContain("Separate three things whenever relevant");
    expect(prompt).toContain("what the reader's evidence or data says");
    expect(prompt).toContain("Do not invent additional matchup facts or narratives");
  });

  it("sets a clear first-reading task when no initial reading exists", () => {
    const prompt = buildCompanionPrompt({ ...reading, initialReading: "" });

    expect(prompt).toContain("INITIAL READING TASK");
    expect(prompt).toContain("This interpretation becomes the anchor for later Companion follow-ups.");
    expect(prompt).not.toContain("EXISTING INITIAL READING — INTERPRETIVE ANCHOR");
  });

  it("keeps the same voice and discernment for I Ching readings", () => {
    const iching = {
      ...reading,
      method: "iching" as const,
      spreadName: "One changing address",
      cards: [{ position: "Present address", card: "Waiting", reversed: false }],
    };
    const prompt = buildCompanionPrompt(iching);

    expect(prompt).toContain("Method: I Ching");
    expect(prompt).toContain("do not apply Tarot suit or Major Arcana statistics");
    expect(prompt).toContain("Speak directly in the first person");
  });

  it("passes the supplied lunar mansion overlays to the companion", () => {
    const lunar = {
      ...reading,
      method: "lunar" as const,
      cards: [{ position: "The matter", card: "Three of Wands", reversed: false }],
    };
    const prompt = buildCompanionPrompt(lunar);

    expect(prompt).toContain("LUNAR MANSION DETAILS");
    expect(prompt).toContain("Bharani");
    expect(prompt).toContain("Manzil");
  });
});
