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
    "READING DATA",
    "Method: " + (reading.method === "tarot" ? "Tarot" : reading.method === "lunar" ? "Lunar Mansion (36 numbered Tarot decans)" : "I Ching"),
    "Spread: " + reading.spreadName,
    "Question or intention: " + (reading.intention || "No question was supplied."),
    "Cards and positions:",
    cardContext,
    synthesisContext,
    "Previous reading: " + reading.initialReading.slice(0, 4500),
  ].filter(Boolean).join("\n");
}
