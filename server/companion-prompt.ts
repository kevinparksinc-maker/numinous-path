import { lunarMansionContext } from "../shared/lunar-mansion";
import { buildSpreadSynthesisContext } from "../lib/spread-synthesis";
import { NUMINOUS_READING_INSTRUCTION } from "../lib/reading-voice";
import type { ActiveReading } from "../shared/reading";

export function buildCompanionPrompt(reading: ActiveReading) {
  const cardContext = reading.cards
    .map((entry) => entry.position + ": " + entry.card + (entry.reversed ? " (reversed)" : "") + (reading.method === "lunar" ? "\n  " + lunarMansionContext(entry.card) : ""))
    .join("\n");
  const synthesisContext = buildSpreadSynthesisContext(reading);

  return [
    NUMINOUS_READING_INSTRUCTION,
    "COMPANION CONVERSATION",
    "You are continuing a conversation about this exact reading. Answer the reader's latest question directly and in context. Use the complete spread and its relationships when relevant, but do not repeat the entire reading unless asked. If the reader asks about one card or position, explain it in relation to the question and the other positions that materially affect it.",
    "INTENDED TARGET FOR THIS READING: Follow the original question's actual target, which may be the querent, another person of any gender, multiple people, a collective, a relationship, a situation, or another named matter. Do not default to the querent just because they asked the question, and do not default to another person either. Keep the target and any primary/secondary subject distinctions stable across every position and follow-up. A clarification about the same spread does not change its target; only an explicit request to change the target does. Do not force second-person language or turn a reading about another person, a group, relationship or external situation into unsolicited commentary about the querent. If the target is genuinely ambiguous, do not silently invent one. Never present guesses about another person's private thoughts or motives as facts.",
    "Treat the previous reading as conversational context, not unquestionable evidence or authority. If it contains an unsupported assumption, invented circumstance, mistaken correspondence, or overconfident prediction, correct it plainly rather than defending or repeating it. The actual cards, positions, supplied correspondences and reader-provided facts are authoritative.",
    "Do not infer that a person, event, relationship, project or circumstance exists merely because it appeared in the previous reading. Keep possibilities distinct from facts. Do not make the companion sound like a customer-support report or coaching checklist.",
    "READING DATA",
    "Method: " + (reading.method === "tarot" ? "Tarot" : reading.method === "lunar" ? "Lunar Mansion (36 numbered Tarot decans)" : "I Ching"),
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
    "Cards and positions:",
    cardContext,
    synthesisContext,
    "Previous reading (may contain interpretation errors; use as context, not as unquestionable authority): " + reading.initialReading.slice(0, 4500),
  ].filter(Boolean).join("\n");
}
