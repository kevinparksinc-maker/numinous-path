import type { ActiveReading, CardSelection } from "../shared/reading";
import { angelCardContext } from "../shared/angelic-wisdom";
import { NAKSHATRA_CANON } from "../shared/lunar-mansion";

/**
 * Four independent symbolic witnesses, interpreted together without forcing
 * one-to-one correspondences between traditions.
 */
export const UNIFIED_SYNTHESIS_INSTRUCTION = `UNIFIED FOUR-SYSTEM SYNTHESIS — REQUIRED METHOD

This reading contains four independently selected sources: I Ching, Angelic Wisdom, Nakshatra, and Tarot. They are not four names for the same thing. Preserve the distinct interpretive discipline of each source, then synthesize their combined testimony.

SOURCE RESPONSIBILITIES
1. I CHING — Situational structure and movement. Interpret the primary hexagram, each supplied changing line, and the relating hexagram as a coherent account of the present condition and its possible direction. The cast data is fixed evidence; never recalculate it or invent classical line quotations.
2. ANGELIC WISDOM — The angelic symbolic influence. Interpret the selected Shem HaMephorash angel using only verified metadata supplied in the reading. The unified draw uses the canonical 72-angel sequence; do not invent sigils, divine names, offices, planetary assignments, or Tarot correspondences.
3. NAKSHATRA — The deeper pattern or disposition. Use the selected lunar mansion's supplied ruler, deity, symbol, and core theme. Do not turn this into a generic zodiac reading or claim that a single Nakshatra establishes a birth chart or actual Moon placement.
4. TAROT — The lived expression of the matter. Interpret the specific card, suit, rank, imagery, orientation, and question. It provides a concrete archetypal expression, not a replacement for the other systems.

SYNTHESIS RULES
- Begin with the exact question or intention. If none was supplied, conduct an open consultation without inventing a hidden question or a specific life circumstance.
- Interpret each source on its own terms before comparing them.
- Identify genuine convergence: distinct sources independently pointing toward the same underlying dynamic.
- Identify productive tension or contradiction: explain what each source sees differently rather than forcing agreement.
- Identify complementarity: one source may describe the condition, another its deeper pattern, another its influence, and another its practical expression.
- Build correspondences dynamically from the actual symbols and verified supplied metadata. There is no automatic one-to-one mapping between 64 hexagrams, 72 angels, 27 Nakshatras, and 78 Tarot cards. Do not fabricate a numerical crosswalk or claim that a shared keyword proves a traditional correspondence.
- Do not give each system an equal amount of prose merely for symmetry. Give each source the weight its actual evidence deserves.
- Do not repeat four separate mini-readings and call that synthesis. Explain what becomes visible only when the four perspectives are considered together.
- Preserve contradictions, uncertainty, and the limits of the evidence. Do not manufacture certainty, prediction, causal links, or spiritual authority.
- End with one coherent conclusion that answers the question as specifically as the symbols allow. Distinguish the strongest shared message from secondary possibilities and what remains indeterminate.\n\nOUTPUT STANDARD\nLead with the integrated message, not four isolated readings. Then explain the strongest convergence, any meaningful tension or contradiction, and what each tradition adds to the combined picture. Close with a concise synthesis and grounded discernment. Use headings only when they clarify the reading; do not force a section when the evidence does not support it.`;

function findCard(cards: CardSelection[], prefix: string): CardSelection | undefined {
  return cards.find((entry) => entry.position.startsWith(prefix));
}

/** Supplies the actual source evidence and verified metadata to the interpreter. */
export function buildUnifiedSynthesisContext(reading: ActiveReading): string {
  const iching = findCard(reading.cards, "I Ching");
  const angel = findCard(reading.cards, "Angelic Wisdom");
  const nakshatra = findCard(reading.cards, "Nakshatra");
  const tarot = findCard(reading.cards, "Tarot");
  const mansion = nakshatra
    ? NAKSHATRA_CANON.find((entry) => entry.name.toLowerCase() === nakshatra.card.trim().toLowerCase())
    : undefined;

  const sections = [
    "UNIFIED READING — SOURCE EVIDENCE REGISTER",
    "Question or intention: " + (reading.intention.trim() || "No question supplied; use the open-consultation instruction."),
    iching
      ? "I CHING CAST (complete supplied evidence; do not recalculate):\n" + iching.card
      : "I CHING: Missing source evidence. Do not invent a cast.",
    angel
      ? "ANGELIC WISDOM: " + angel.card + "\n" + angelCardContext(angel.card)
      : "ANGELIC WISDOM: Missing source evidence. Do not invent an angel.",
    nakshatra
      ? mansion
        ? "NAKSHATRA: " + mansion.name + "\nRuler: " + mansion.ruler + "\nDeity: " + mansion.deity + "\nSymbol: " + mansion.symbol + "\nCore theme: " + mansion.core
        : "NAKSHATRA: " + nakshatra.card + "\nNo verified canonical metadata was found for this name. Do not invent its ruler, deity, symbol, or theme."
      : "NAKSHATRA: Missing source evidence. Do not invent a lunar mansion.",
    tarot
      ? "TAROT: " + tarot.card + (tarot.reversed ? " (reversed)" : " (upright)")
      : "TAROT: Missing source evidence. Do not invent a card.",
    "Source completeness: " + [iching, angel, nakshatra, tarot].filter(Boolean).length + " of 4 systems supplied.",
    "Interpret the actual source evidence above. Do not substitute another card, cast, angel, or Nakshatra.",
  ];

  return sections.join("\n\n");
}
