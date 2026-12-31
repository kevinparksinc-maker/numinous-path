import { lunarMansionContext } from "../shared/lunar-mansion";
import { angelCardContext } from "../shared/angelic-wisdom";
import { buildSpreadSynthesisContext } from "../lib/spread-synthesis";
import { buildUnifiedSynthesisContext, UNIFIED_SYNTHESIS_INSTRUCTION } from "../lib/unified-synthesis";
import { NUMINOUS_READING_INSTRUCTION } from "../lib/reading-voice";
import type { ActiveReading } from "../shared/reading";

export function buildCompanionPrompt(reading: ActiveReading, options: { includeEvidence?: boolean } = {}) {
  const includeEvidence = options.includeEvidence !== false;
  const cardContext = includeEvidence ? reading.cards
    .map((entry) => entry.position + ": " + entry.card + (entry.reversed ? " (reversed)" : "") + (reading.method === "lunar" ? "\n  " + lunarMansionContext(entry.card) : reading.method === "angelic" ? "\n  " + angelCardContext(entry.card) : ""))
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
    ...(reading.method === "iching" ? [
      "I CHING CAST EVIDENCE: Each position contains a separate complete six-line three-coin cast. The cast data includes the primary hexagram, all six line values and yin/yang states, which lines are changing, and the resulting hexagram. Treat these supplied results as fixed evidence. Never recalculate, alter, omit, or invent a line or hexagram.",
      "Interpret every position's cast in relation to that position and then synthesize the casts as one spread. Distinguish each primary condition from its own resulting figure. Explain how the positions reinforce, qualify, or challenge one another. Do not treat multiple position casts as one six-line figure.",
      reading.intention.trim()
        ? "Use the reader's question as the organizing thread for every position."
        : "No question was supplied. Give a complete open consultation of the reader's present condition and the direction or response suggested by the cast. Do not refuse, ask for a question, invent a hidden question, or assume a specific relationship, job, conflict, family situation, or event.",
      "Do not dump line numbers or coin values into the prose. Use them internally to interpret the structure and movement. Name a hexagram only when doing so genuinely helps explain the reading.",
    ] : []),
    ...(reading.method === "angelic" ? [
      "ANGELIC WISDOM INTERPRETATION: This reading uses the 72-fold Shem HaMephorash angelic sequence, with six separate supplementary archangel cards from Travis McHenry's Angel Tarot. The numbered 72 are the Kabbalistic core; the six archangels are additional cards and must never be counted as angels 73–78 or merged into the 72-fold order.",
      "Interpret each angel by its identity, traditional name and available Kabbalistic choir grouping. Explain the angel's specific message in the assigned position and how it narrows the actual question. Do not substitute generic angelic reassurance. Do not invent sigils, divine names, offices, planetary or zodiac correspondences, or quotations from McHenry's guidebook. Transliteration and historical correspondences vary; distinguish the broad Shem tradition from deck-specific details that have not been verified. Treat any extra angels added in future as a clearly separate supplementary collection, never as replacements or additions to the canonical 72.",
      "This is symbolic interpretation, not verified fact or guaranteed prediction. Make the strongest precise interpretation supported by the angel identity, position, question and surrounding cards, then state what remains uncertain."
      ,"ANGELIC READING OUTPUT CONTRACT — NON-NEGOTIABLE: The reader wants to know WHO the angel is and WHAT ITS PRESENCE MEANS in this exact position. For EVERY angel, write a distinct, substantive interpretation under its position heading. First identify the angel by name and, when supplied, its numbered Shem identity and choir. Then explain its defining traditional themes in plain language; translate those themes into a direct message for this position; explain why this angel appearing HERE matters to the original question; identify the concrete subject, pattern, choice, pressure, resource or action its symbolism points toward when the evidence supports one; and explain how it qualifies or reinforces the other angels. Do not merely repeat the angel number, choir, or keyword list. Do not output reference-database prose such as paraphrased thematic-association labels or warnings about invented correspondences as the reading. Those are internal evidence, not the message. Do not write as though the angel literally spoke unless the reader explicitly requests an oracle-voice style. Keep historical identity and interpretation distinct: name the tradition accurately, then clearly present the contextual meaning as interpretation."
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
