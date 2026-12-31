import { describe, expect, it } from "vitest";

import { buildCompanionPrompt } from "../server/companion-prompt";

const tarotReading = {
  id: "reading-1",
  createdAt: "2026-12-26T00:00:00.000Z",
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

describe("companion prompt", () => {
  it("uses the shared Master Interpretation framework and natural connected prose", () => {
    const prompt = buildCompanionPrompt(tarotReading);

    expect(prompt).toContain("You are Numinous Path's master interpreter");
    expect(prompt).toContain("THE NUMINOUS SYNTHESIS METHOD");
    expect(prompt).toContain("POSITIONAL AND RELATIONAL INTELLIGENCE");
    expect(prompt).toContain("CONVERGENCE AND EMERGENT MEANING");
    expect(prompt).toContain("Bring the spread's strongest themes, relationships, tensions, resources and direction into one coherent message");
    expect(prompt).toContain("Deliver the reading as a natural, continuous message in clear contemporary language");
    expect(prompt).toContain("Do not write like a project report");
    expect(prompt).toContain("THE MESSAGE OF EVERY SYMBOL");
    expect(prompt).toContain("Its direct message: the central statement");
    expect(prompt).toContain("BIBLICAL WISDOM AND SACRED DIMENSION");
    expect(prompt).toContain("DIVINE PRINCIPLES AND SPIRITUAL SEASONS");
    expect(prompt).toContain("Kabbalah a meaningful interpretive presence across Tarot, Lunar Mansion/Nakshatra layers, and I Ching");
    expect(prompt).toContain("the direct message of every selected symbol must be unmistakable");
  });

  it("requires precise, narrowed interpretations instead of generic or evasive readings", () => {
    const prompt = buildCompanionPrompt(tarotReading);

    expect(prompt).toContain("PRECISION, SPECIFICITY AND INTERPRETIVE RESPONSIBILITY");
    expect(prompt).toContain("NARROW THE FIELD — DO NOT HIDE BEHIND GENERALITIES");
    expect(prompt).toContain("Three of Pentacles points toward cooperation, coordinated skills");
    expect(prompt).toContain("Three of Cups points toward friendship, social connection");
    expect(prompt).toContain("Three of Swords points toward emotional pain");
    expect(prompt).toContain("Do not stop at the element or suit.");
    expect(prompt).toContain("Do not list every possible dictionary meaning");
    expect(prompt).toContain("Be willing to make a clear best-supported interpretation.");
    expect(prompt).toContain("The reader is free to decide whether the interpretation resonates");
    expect(prompt).toContain("PRECISION IS REQUIRED IN EVERY FOLLOW-UP");
  });

  it("passes actual cards, positions, and computed spread evidence", () => {
    const prompt = buildCompanionPrompt(tarotReading);

    expect(prompt).toContain("Two of Wands");
    expect(prompt).toContain("Present: The Sun");
    expect(prompt).toContain("Spread evidence");
    expect(prompt).toContain("Major Arcana cards: The Sun, The Lovers");
    expect(prompt).toContain("No suit repeats in this spread.");
    expect(prompt).toContain("Should I make a large investment?");
  });

  it("follows the intended target without defaulting every reading to the querent", () => {
    const female = buildCompanionPrompt({ ...tarotReading, intention: "What is happening in her life right now?" });
    const male = buildCompanionPrompt({ ...tarotReading, intention: "What is happening in his career right now?" });
    const collective = buildCompanionPrompt({ ...tarotReading, intention: "What is happening within our team?" });
    const relationship = buildCompanionPrompt({ ...tarotReading, intention: "Where is this relationship heading?" });
    const self = buildCompanionPrompt({ ...tarotReading, intention: "What should I understand about my next decision?" });
    const ambientEnergy = buildCompanionPrompt({ ...tarotReading, intention: "What is the energy around me right now?" });
    const relocation = buildCompanionPrompt({ ...tarotReading, intention: "What happens if I move to this place?" });
    const placeConnection = buildCompanionPrompt({ ...tarotReading, intention: "What is my energy pertaining to this place?" });
    const cosmic = buildCompanionPrompt({ ...tarotReading, intention: "What do the planets indicate?" });

    for (const prompt of [female, male, collective, relationship, self, ambientEnergy, relocation, placeConnection, cosmic]) {
      expect(prompt).toContain("INTENDED READING TARGET");
      expect(prompt).toContain("INTENDED TARGET FOR THIS READING");
      expect(prompt).toContain("Distinguish three things whenever relevant");
    }
    expect(female).toContain("What is happening in her life right now?");
    expect(male).toContain("What is happening in his career right now?");
    expect(collective).toContain("What is happening within our team?");
    expect(relationship).toContain("Where is this relationship heading?");
    expect(self).toContain("What should I understand about my next decision?");
    expect(ambientEnergy).toContain("What is the energy around me right now?");
    expect(relocation).toContain("What happens if I move to this place?");
    expect(placeConnection).toContain("What is my energy pertaining to this place?");
    expect(cosmic).toContain("What do the planets indicate?");
  });

  it("keeps broad or unstated questions open instead of inventing circumstances", () => {
    const prompt = buildCompanionPrompt({ ...tarotReading, intention: "" });

    expect(prompt).toContain("Question or intention: No question was supplied.");
    expect(prompt).toContain("Do not assume which domain the reader means when the question is broad or unstated");
    expect(prompt).toContain("If the question is missing or broad, keep the interpretation appropriately open");
  });

  it("interprets complete I Ching casts and supports an open reading without a question", () => {
    const iching = {
      ...tarotReading,
      method: "iching" as const,
      spreadName: "Open I Ching Consultation",
      intention: "",
      cards: [{
        position: "The present condition",
        card: "Hexagram 5: Xu — Waiting\nPrimary pattern: 111010\nLine 1: 7 (yang, stable); Line 2: 6 (yin, changing); Line 3: 8 (yin, stable); Line 4: 7 (yang, stable); Line 5: 9 (yang, changing); Line 6: 8 (yin, stable)\nChanging lines: 2, 5\nOutcome: Hexagram 38: Kui — Opposition (110101)",
        reversed: false,
      }],
    };
    const prompt = buildCompanionPrompt(iching);

    expect(prompt).toContain("Method: I Ching");
    expect(prompt).toContain("I CHING CAST EVIDENCE");
    expect(prompt).toContain("Each position contains a separate complete six-line three-coin cast");
    expect(prompt).toContain("No question was supplied. Give a complete open consultation");
    expect(prompt).toContain("Hexagram 5: Xu — Waiting");
    expect(prompt).toContain("Changing lines: 2, 5");
    expect(prompt).toContain("do not apply Tarot suit or Major Arcana statistics");
    expect(prompt).toContain("State what the primary hexagram is saying about the actual question");
    expect(prompt).toContain("Give each changing line a clear contextual message");
    expect(prompt).toContain("what the resulting hexagram says about the direction or transformed condition");
    expect(prompt).toContain("thematic parallels with Kabbalistic ideas");
  });

  it("passes the lunar mansion overlays as internal interpretive evidence", () => {
    const lunar = {
      ...tarotReading,
      method: "lunar" as const,
      cards: [{ position: "The matter", card: "Three of Wands", reversed: false }],
    };
    const prompt = buildCompanionPrompt(lunar);

    expect(prompt).toContain("LUNAR MANSION MODE");
    expect(prompt).toContain("Nakshatra and Manzil testimony");
    expect(prompt).toContain("Bharani");
    expect(prompt).toContain("Manzil");
    expect(prompt).toContain("For each selected card, state its direct message in its position");
    expect(prompt).toContain("Explain what the relevant Nakshatra contributes to the card's message");
    expect(prompt).toContain("clearly distinguishing thematic comparison from an established correspondence");
  });
  it("gives Angelic Wisdom a distinct, precise Kabbalistic interpretation context", () => {
    const angelic = buildCompanionPrompt({
      ...tarotReading,
      method: "angelic" as const,
      spreadName: "Angelic Wisdom Consultation",
      cards: [
        { position: "Central message", card: "Vehuiah", reversed: false },
        { position: "Supporting influence", card: "Michael", reversed: false },
      ],
    });
    expect(angelic).toContain("Method: Angelic Wisdom");
    expect(angelic).toContain("ANGELIC WISDOM INTERPRETATION");
     expect(angelic).toContain("Do not invent sigils, divine names");
    expect(angelic).toContain("Never expose angel numbers, choir names or group numbers, database fields, catalog descriptions, theme lists, internal notes, source citations, or deck-guidebook metadata.");
    expect(angelic).toContain("Do not call the selections “angel cards” or describe how the deck is organized.");
    expect(angelic).toContain("Do not use numbered or titled position sections; keep the reading as connected natural prose.");
    expect(angelic).toContain("weave all positions into one coherent reading");
    expect(angelic).toContain("Preserve authentic angelic and Kabbalistic language where it is meaningful, but explain unfamiliar terms simply.");
    expect(angelic).not.toContain("Shem HaMephorash angel #");
    expect(angelic).not.toContain("traditional choir grouping");
  });

  it("supplies angel-specific meaning internally without exposing catalog metadata", () => {
    const angelic = buildCompanionPrompt({
      ...tarotReading,
      method: "angelic" as const,
      spreadName: "The Pillar of Practical Stability Spread",
      intention: "What needs attention to make my life more stable?",
      cards: [
        { position: "Immediate Foundation", card: "Hahaiah", reversed: false },
        { position: "Divine Alignment", card: "Lecabel", reversed: false },
        { position: "Practical Action", card: "Menadel", reversed: false },
        { position: "Internal Obstacle", card: "Iah-hel", reversed: false },
        { position: "Sustained Outcome", card: "Mikael", reversed: false },
      ],
    });

    expect(angelic).toContain("ANGELIC REFERENCE EVIDENCE — INTERNAL USE ONLY");
    expect(angelic).toContain("Immediate Foundation: Hahaiah — supplied interpretive themes: refuge, dreams, hidden mysteries, discretion.");
    expect(angelic).toContain("Divine Alignment: Lecabel — supplied interpretive themes: knowledge, teaching, mathematics, agriculture.");
    expect(angelic).toContain("Practical Action: Menadel — supplied interpretive themes: work, livelihood, stability, release from unjust constraint.");
    expect(angelic).toContain("Internal Obstacle: Iah-hel — supplied interpretive themes: contemplation, high sciences, meditation, solitude.");
    expect(angelic).toContain("Sustained Outcome: Mikael — supplied interpretive themes: travel safety, uncovering conspiracies, diplomacy, discernment.");
    expect(angelic).toContain("Turn the themes into a clear, direct spiritual message");
    expect(angelic).not.toMatch(/Shem HaMephorash angel #|traditional choir grouping|group [1-9] of 9|source reference:/i);
  });

  it("can build the full Companion instruction set without repeating position evidence", () => {
    const prompt = buildCompanionPrompt(tarotReading, { includeEvidence: false });
    expect(prompt).toContain("You are Numinous Path's master interpreter");
    expect(prompt).toContain("INTENDED TARGET FOR THIS READING");
    expect(prompt).toContain("Question or intention: Should I make a large investment?");
    expect(prompt).not.toContain("Cards and positions:");
    expect(prompt).not.toContain("Two of Wands");
  });

});
