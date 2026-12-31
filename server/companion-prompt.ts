import { lunarMansionContext } from "../shared/lunar-mansion";
import { buildSpreadSynthesisContext } from "../lib/spread-synthesis";
import { buildUnifiedSynthesisContext, UNIFIED_SYNTHESIS_INSTRUCTION } from "../lib/unified-synthesis";
import { NUMINOUS_READING_INSTRUCTION } from "../lib/reading-voice";
import { findAngelCard } from "../shared/angelic-wisdom";
import type { ActiveReading } from "../shared/reading";

function buildAngelicReferenceContext(reading: ActiveReading): string {
  const entries = reading.cards.map((entry) => {
    const angel = findAngelCard(entry.card);
    if (!angel) return entry.position + ": " + entry.card + " — no verified reference themes supplied; do not invent them.";
    if ("themes" in angel) {
      return entry.position + ": " + angel.name + " — supplied interpretive themes: " + angel.themes.join(", ") + ".";
    }
    return entry.position + ": " + angel.name + " — supplementary archangel; no specific interpretive themes are supplied in this reference.";
  });
  return [
    "ANGELIC REFERENCE EVIDENCE — INTERNAL USE ONLY",
    "The following are concise, paraphrased themes supplied for interpretation, not text to repeat or display. They are not guaranteed powers or universal doctrine.",
    "Use each angel's themes as a starting point, then interpret them through the exact position, the reader's actual question, and the relationships among the angels. Turn the themes into a clear, direct spiritual message about the matter being asked. Explain what this angel is saying here, why its meaning fits this position, and how it changes or supports the whole reading.",
    "Do not recite the theme words as a list, mention that reference themes were supplied, expose catalog or research details, or add numbers, choir/group attributions, source disclaimers, sigils, divine names, astrological details, offices, or guidebook claims. Never invent specific meanings for supplementary angels when no verified themes are supplied.",
    ...entries,
  ].join("\n");
}

export function buildCompanionPrompt(reading: ActiveReading, options: { includeEvidence?: boolean } = {}) {
  const includeEvidence = options.includeEvidence !== false;
  const cardContext = includeEvidence ? reading.cards
    .map((entry) => entry.position + ": " + entry.card + (entry.reversed ? " (reversed)" : "") + (reading.method === "lunar" ? "\n  " + lunarMansionContext(entry.card) : ""))
    .join("\n") : "";
  const synthesisContext = includeEvidence ? buildSpreadSynthesisContext(reading) : "";

  return [
    NUMINOUS_READING_INSTRUCTION,
    ...(reading.method === "unified" ? [UNIFIED_SYNTHESIS_INSTRUCTION] : []),
    "COMPANION CONVERSATION",
    "PRECISION IS REQUIRED IN EVERY FOLLOW-UP: Interpret the actual card or symbol, not a generic theme. Use its suit/element, number or rank, individual identity, imagery, orientation, position and relationships to narrow the subject to the most relevant domain and dynamic. Do not dump a list of unrelated meanings or hide behind vague phrases. State the strongest supported interpretation, explain what in the reading supports it, distinguish it from what remains uncertain, and let the reader decide whether it applies. A symbolic reading is not verified fact or a guaranteed prediction, but that limitation is never an excuse to avoid a clear interpretation.",
    "You are continuing a conversation about this exact reading. Answer the reader's latest question directly and in context. Use the complete spread and its relationships when relevant, but do not repeat the entire reading unless asked. If the reader asks about one card or position, explain it in relation to the question and the other positions that materially affect it.",
    "INTENDED TARGET FOR THIS READING: Follow the exact subject of the original question. It may be a person, group, relationship, place, move, decision, event, situation, dynamic, object, environment, surrounding energy, spiritual matter, universe, stars, planets, or any other thing. Distinguish the person asking from the perspective requested and from the actual subject; they may differ. For example, a question about energy around the reader is about that surrounding energy, a question about moving to a place is about that move and place, and a question about the reader's energy in relation to a place is about that connection. Do not default to the querent just because they asked, and do not default to another person either. Keep the target and primary/secondary distinctions stable across every position and follow-up. A clarification about the same spread does not change its target; only an explicit request to change it does. Do not force second-person language or turn an external subject into unsolicited commentary about the querent. If the target is genuinely ambiguous, do not silently invent one. Never present guesses about another person's private thoughts or motives as facts.",
    "Treat the previous reading as conversational context, not unquestionable evidence or authority. If it contains an unsupported assumption, invented circumstance, mistaken correspondence, or overconfident prediction, correct it plainly rather than defending or repeating it. The actual cards, positions, supplied correspondences and reader-provided facts are authoritative.",
    "Do not infer that a person, event, relationship, project or circumstance exists merely because it appeared in the previous reading. Keep possibilities distinct from facts. Do not make the companion sound like a customer-support report or coaching checklist.",
    "READING DATA",
    "Method: " + (reading.method === "unified" ? "Tarot-centered Unified Oracle (mapped Shem angel and King Wen hexagram per Tarot card, one live consultation-level I Ching cast, eligible Minor Arcana overlays, and Hermetic Kabbalah)" : reading.method === "tarot" ? "Tarot" : reading.method === "lunar" ? "Lunar Mansion (36 numbered Tarot decans)" : reading.method === "angelic" ? "Angelic Wisdom (72 Shem HaMephorash angels plus six supplementary archangel cards)" : "I Ching"),
    "Spread: " + reading.spreadName,
    "Question or intention: " + (reading.intention || "No question was supplied."),
    ...(reading.method === "angelic" ? [buildAngelicReferenceContext(reading)] : []),
    ...(reading.method === "iching" ? [
      "I CHING CAST EVIDENCE: Each position contains a separate complete six-line three-coin cast. The cast data includes the primary hexagram, all six line values and yin/yang states, which lines are changing, and the resulting hexagram. Treat these supplied results as fixed evidence. Never recalculate, alter, omit, or invent a line or hexagram.",
      "Interpret every position's cast in relation to that position and then synthesize the casts as one spread. Distinguish each primary condition from its own resulting figure. Explain how the positions reinforce, qualify, or challenge one another. Do not treat multiple position casts as one six-line figure.",
      reading.intention.trim()
        ? "Use the reader's question as the organizing thread for every position."
        : "No question was supplied. Give a complete open consultation of the reader's present condition and the direction or response suggested by the cast. Do not refuse, ask for a question, invent a hidden question, or assume a specific relationship, job, conflict, family situation, or event.",
      "Do not dump line numbers or coin values into the prose. Use them internally to interpret the structure and movement. Name a hexagram only when doing so genuinely helps explain the reading.",
    ] : []),
    ...(reading.spreadName === "As Above, So Below" ? [
      "AS ABOVE, SO BELOW — POSITIONAL INTERPRETATION: This spread has seven main positions and one separate bottom-of-the-deck foundation card. Interpret every card through the reader's actual question; these position descriptions guide the meaning but never replace the question.",
      "Where You Stand: Show the actual present position of the subject of the question and the condition they are in now.",
      "Your Connection to the Divine: Read what spiritual guidance, divine influence, higher truth, or relationship with the sacred is present in this matter. Keep the interpretation grounded in the card and question; do not claim certainty about supernatural intervention.",
      "So Below: Show how the matter is taking shape in earthly life — practical circumstances, material conditions, relationships, and what is taking root beneath the visible surface.",
      "Thoughts in the Light: Reveal the conscious thoughts, beliefs, understanding, and perspective openly recognized in the matter.",
      "Thoughts in the Shadow: Reveal unacknowledged thoughts, fears, assumptions, avoidance, or inner conflict that may be influencing the matter. Do not assert private thoughts of another person as fact.",
      "Actions in the Light: Show the deliberate, visible choices and actions being taken in relation to the question.",
      "Actions in the Shadow: Show hidden, unconscious, avoided, or contradictory patterns of behavior that may be shaping the situation. Do not invent actions or motives unsupported by the cards.",
      "Bottom of the Deck · Foundation: This is not an ordinary eighth position. Read it as the underlying foundation or root energy of the entire spread. Use it to qualify and deepen all seven main positions, showing what holds the situation together underneath. Return to this card throughout the synthesis where it materially changes the meaning of another position.",
      "SYNTHESIS: Bring the divine and earthly layers together, then examine how conscious and shadow thoughts connect to conscious and shadow actions. Identify agreement, contradiction, and the gap between intention and behavior where the cards support it. The foundation card must inform the whole reading. Deliver one connected, direct spiritual reading that answers the actual question; do not give eight isolated card definitions or recite these instructions."
    ] : []),
    ...(reading.method === "angelic" ? [
      "ANGELIC WISDOM INTERPRETATION: Read every named angel as a distinct spiritual symbol. Explain its actual message in the exact position it occupies, why it belongs there, and how it reinforces, qualifies, or challenges the other angels. Make every angel’s contribution clear, then weave all positions into one coherent reading that answers the reader’s question. Preserve authentic angelic and Kabbalistic language where it is meaningful, but explain unfamiliar terms simply. Never expose angel numbers, choir names or group numbers, database fields, catalog descriptions, theme lists, internal notes, source citations, or deck-guidebook metadata. Do not call the selections “angel cards” or describe how the deck is organized. Do not use numbered or titled position sections; keep the reading as connected natural prose. Do not invent sigils, divine names, offices, planetary or zodiac correspondences, or guidebook quotations. This is a symbolic interpretation, not verified fact or a guaranteed prediction."
    ] : []),
    ...(includeEvidence ? [
      "Cards and positions:",
      cardContext,
      synthesisContext,
      ...(reading.method === "unified" ? [buildUnifiedSynthesisContext(reading)] : []),
      "Previous reading (may contain interpretation errors; use as context, not as unquestionable authority): " + reading.initialReading.slice(0, 4500),
    ] : []),
  ].filter(Boolean).join("\n");
}
