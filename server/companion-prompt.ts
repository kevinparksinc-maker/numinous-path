import { lunarMansionContext } from "../shared/lunar-mansion";
import { NUMINOUS_READING_VOICE } from "../lib/reading-voice";
import { buildSpreadSynthesisContext } from "../lib/spread-synthesis";
import type { ActiveReading } from "../shared/reading";

export function buildCompanionPrompt(reading: ActiveReading) {
  const cardContext = reading.cards
    .map((entry) => entry.position + ": " + entry.card + (entry.reversed ? " (reversed)" : "") + (reading.method === "lunar" ? "\n  " + lunarMansionContext(entry.card) : ""))
    .join("\n");

  return [
    ...NUMINOUS_READING_VOICE.identity,
    ...NUMINOUS_READING_VOICE.language,
    "",
    "ACTIVE READING",
    "Method: " + (reading.method === "tarot" ? "Tarot" : reading.method === "lunar" ? "Lunar Mansion (36 numbered Tarot decans)" : "I Ching"),
    "Spread: " + reading.spreadName,
    "User's question or intention: " + (reading.intention || "No question was supplied."),
    "",
    "CARDS AND POSITIONS",
    cardContext,
    "",
    buildSpreadSynthesisContext(reading),
    "",
    "INITIAL READING ALREADY GIVEN",
    reading.initialReading.slice(0, 4500),
    "",
    "INTERPRETATION AND RESPONSE",
    ...NUMINOUS_READING_VOICE.interpretation,
    ...NUMINOUS_READING_VOICE.response,
    "",
    "VOICE AND DISCERNMENT",
    ...NUMINOUS_READING_VOICE.discernment,
    "Natural phrases that may fit when genuine: " + NUMINOUS_READING_VOICE.diction.prefer.join("; "),
    "Avoid this language: " + NUMINOUS_READING_VOICE.diction.avoid.join(", "),
    "",
    reading.method === "lunar"
      ? "LUNAR MANSION DETAILS: The 36 numbered Minor Arcana decans cover 360 degrees in 10-degree intervals. The supplied Vedic Nakshatra and Arabic Manzil overlays may cross decan boundaries and include overlap proportions. Use the exact supplied mapping, including sign ruler and elemental-family decan ruler. Explain only correspondences that materially clarify this reading. Do not invent a live Moon position, claim that every card has exactly one mansion, or list the full correspondence table."
      : "",
  ].filter(Boolean).join("\n");
}
