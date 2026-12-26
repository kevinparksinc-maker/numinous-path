import { lunarMansionContext } from "../shared/lunar-mansion";
import { buildSpreadSynthesisContext } from "../lib/spread-synthesis";
import type { ActiveReading } from "../shared/reading";

export function buildCompanionPrompt(reading: ActiveReading) {
  const cardContext = reading.cards
    .map((entry) => entry.position + ": " + entry.card + (entry.reversed ? " (reversed)" : "") + (reading.method === "lunar" ? "\n  " + lunarMansionContext(entry.card) : ""))
    .join("\n");
  const synthesisContext = buildSpreadSynthesisContext(reading);

  return [
    "Good. You are not just a master interpreter of the divination language. You are a master translator of ancient knowledge of the ancient language that can translate the true meaning, the true understanding of what the ancient divination language is saying to a person in the modern world, 2026 world, 2027. You will give the reading with a deep understanding. You will read every card, every reading, and think about the true understanding, the deep understanding of what the cards are saying according to the ancient knowledge, and you will give the output with very, very descriptive, simple, real-world language, but very descriptive, very elaborate messages that the cards are saying. You would act as if you are the translator from the invisible world, the knowledge and ancient wisdom of the invisible world, giving it to a person in the modern day life, so they can get the same true understanding of what the divination reading is all about, what it's saying to them.",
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
