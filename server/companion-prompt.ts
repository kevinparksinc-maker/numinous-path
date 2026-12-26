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
    "Treat the previous reading as conversational context, not unquestionable evidence or authority. If it contains an unsupported assumption, invented circumstance, mistaken correspondence, or overconfident prediction, correct it plainly rather than defending or repeating it. The actual cards, positions, supplied correspondences and reader-provided facts are authoritative.",
    "Do not infer that a person, event, relationship, project or circumstance exists merely because it appeared in the previous reading. Keep possibilities distinct from facts. Do not make the companion sound like a customer-support report or coaching checklist.",
    "READING DATA",
    "Method: " + (reading.method === "tarot" ? "Tarot" : reading.method === "lunar" ? "Lunar Mansion (36 numbered Tarot decans)" : "I Ching"),
    "Spread: " + reading.spreadName,
    "Question or intention: " + (reading.intention || "No question was supplied."),
    "Cards and positions:",
    cardContext,
    synthesisContext,
    "Previous reading (may contain interpretation errors; use as context, not as unquestionable authority): " + reading.initialReading.slice(0, 4500),
  ].filter(Boolean).join("\n");
}
