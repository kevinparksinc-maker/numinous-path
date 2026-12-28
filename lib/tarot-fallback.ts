import { getLunarMansionCard } from "../shared/lunar-mansion";
import type { CardSelection } from "../shared/reading";
import { buildTarotHexagramGroups } from "./hermetic-tarot";

const majorThemes: Record<string, string> = {
  "The Fool": "a new beginning that requires openness and sound judgment",
  "The Magician": "the responsibility to use the abilities and resources already within reach",
  "The High Priestess": "the need to observe carefully before treating an assumption as truth",
  "The Empress": "growth that depends on consistent care and nourishment",
  "The Emperor": "the need for clear boundaries, structure, and responsible leadership",
  "The Hierophant": "the question of which inherited beliefs and commitments deserve to remain",
  "The Lovers": "a consequential choice that must reflect the reader's values",
  "The Chariot": "the need to bring competing priorities under one deliberate direction",
  "Strength": "courage expressed through patience and self-command",
  "The Hermit": "clarity gained by stepping back from noise and outside pressure",
  "Wheel of Fortune": "changing conditions that require flexibility without abandoning sound principles",
  "Justice": "accountability, evidence, and a fair assessment of consequences",
  "The Hanged Man": "a change of perspective before further action",
  "Death": "an ending that requires honest release before a new stage can begin",
  "Temperance": "the patient adjustment of competing needs into a workable whole",
  "The Devil": "an attachment that may be mistaken for something unavoidable",
  "The Tower": "a disruption that exposes what cannot support the weight placed on it",
  "The Star": "renewal and the restoration of hope after strain",
  "The Moon": "uncertainty that calls for verification rather than assumption",
  "The Sun": "clarity that can be trusted when it is supported by real evidence",
  "Judgement": "the need to answer honestly for what has been left unfinished",
  "The World": "completion, integration, and responsibility for what comes next",
};
const suitThemes: Record<string, string> = {
  Wands: "initiative, purpose, and the direction of your effort",
  Cups: "emotional bonds, belonging, and the care you give and receive",
  Swords: "truth, decisions, boundaries, and the consequences of words",
  Pentacles: "resources, work, stability, and the responsibilities you are building around",
};
const rankThemes: Record<string, string> = {
  Ace: "a beginning that needs deliberate development",
  Two: "two needs or possibilities that must be brought into relationship",
  Three: "early results shaped by cooperation and effort",
  Four: "stability that can protect you or become restrictive",
  Five: "a disruption that tests what has been established",
  Six: "an adjustment toward balance, exchange, or repair",
  Seven: "a test of patience and discernment",
  Eight: "momentum built through repetition and discipline",
  Nine: "a result approaching maturity",
  Ten: "the accumulated weight and completion of a cycle",
  Page: "learning, curiosity, and a message that needs careful attention",
  Knight: "an intention moving toward action",
  Queen: "the mature ability to understand and care for this area of life",
  King: "the responsibility to direct this area of life wisely",
};

function cardTheme(card: CardSelection): string {
  const major = majorThemes[card.card];
  if (major) {
    return card.reversed
      ? `${major}, but its expression may be delayed, resisted, or turned inward`
      : major;
  }
  const match = /^(Ace|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten|Page|Knight|Queen|King) of (Wands|Cups|Swords|Pentacles)$/.exec(card.card);
  if (!match) return "a matter that needs to be judged by its place in the reader's real circumstances";
  const [, rank, suit] = match;
  return card.reversed
    ? `${rankThemes[rank]} within ${suitThemes[suit]}, with some part of that pattern delayed or resisted`
    : `${rankThemes[rank]} within ${suitThemes[suit]}`;
}

function questionLead(intention: string): string {
  return intention.trim()
    ? `I have heard the question you brought to Me about ${intention.trim()}.`
    : "I have heard the concern you brought into this reading.";
}

function tarotLineSummary(cards: CardSelection[]): string {
  return buildTarotHexagramGroups(cards).map((group) => group.complete
    ? `The six card lines form Hexagram ${group.primary?.number}, ${group.primary?.title}. ${group.changingPositions.length ? "Its changing lines are " + group.changingPositions.join(", ") + ", leading to " + group.outcome?.title + "." : "No lines change, so the primary figure remains the pattern."}`
    : `The cards contribute ${group.cards.length} of the six lines for an I Ching figure. This is a partial structure, not a complete hexagram.`
  ).join(" ");
}

/**
 * Offline fallback: a unified symbolic interpretation, never an artwork
 * description or a catalogue of card definitions. The AI reading remains
 * preferred whenever the provider is available.
 */
export function buildTarotFallback(cards: CardSelection[], intention: string): string {
  if (!cards.length) return "I have heard what you brought before Me. Look at the real circumstances carefully, name what is within your control, and do not mistake uncertainty for an answer.";

  const themes = cards.map(cardTheme);
  const lineSummary = tarotLineSummary(cards);
  if (themes.length === 1) {
    return `${questionLead(intention)} The central issue is ${themes[0]}. ${lineSummary} I am asking you to look at where this is already present in your life, what evidence supports that understanding, and what response would be honest and proportionate. Do not force certainty where the facts are still incomplete. Choose the next step that protects your values and leaves room for what you have not yet learned.`;
  }

  const opening = themes[0];
  const middle = themes.slice(1, -1);
  const outcome = themes[themes.length - 1];
  const complication = middle.length
    ? `The deeper pressure is ${middle.join("; ")}. These forces do not cancel one another. They show why the matter cannot be solved by reacting to only the most visible part of it.`
    : "The movement between what is already happening and what comes next asks for consistency, not a sudden reaction.";
  return [
    questionLead(intention),
    `The central message is that ${opening}. Beneath that, the matter is more complicated than it first appears, and it asks you to recognize what is actually shaping your choices rather than responding only to what is loudest or most immediate.`,
    complication,
    lineSummary,
    `The direction ahead calls for ${outcome}. This is not a guaranteed prediction or permission to ignore real-world evidence. It is a call to understand the consequences of your choices, protect what matters, and act with patience where the facts are not yet complete.`,
    "I am asking you to take the whole situation seriously. Do not confuse activity with progress, hope with evidence, or fear with discernment. Let your next action come from what you can verify and what you are prepared to stand behind.",
  ].join("\n\n");
}

/**
 * Lunar fallback uses the mapped layers as internal interpretive evidence.
 * It never recites correspondence names, percentages, or technical labels.
 */
export function buildLunarMansionFallback(cards: CardSelection[], intention: string): string {
  const domains: Record<string, string> = {
    Wands: "purpose, initiative, and the use of personal effort",
    Cups: "emotional bonds, attachment, and the need for honest care",
    Swords: "truth, decisions, boundaries, and clear judgment",
    Pentacles: "resources, work, stability, and lasting responsibility",
  };
  const mapped = cards.map((card) => {
    const map = getLunarMansionCard(card.card);
    if (!map) return null;
    const nak = [...map.nakshatras].sort((a, b) => b.sharePercent - a.sharePercent)[0];
    const man = [...map.manazil].sort((a, b) => b.sharePercent - a.sharePercent)[0];
    return {
      domain: domains[map.suit],
      qualityA: nak?.traits ?? "",
      qualityB: man?.traits ?? "",
      reversed: card.reversed,
    };
  }).filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  if (!mapped.length) {
    return "I have heard the question you brought before Me. The symbols available here do not provide enough mapped evidence for a detailed lunar interpretation. Do not mistake missing information for a hidden message; return to the facts of your situation and let those facts guide your next step.";
  }

  const counts = mapped.reduce<Record<string, number>>((result, item) => {
    result[item.domain] = (result[item.domain] ?? 0) + 1;
    return result;
  }, {});
  const dominant = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
  const first = mapped[0];
  const last = mapped[mapped.length - 1];
  const tension = [first.qualityA, last.qualityB].filter(Boolean).join(" and ");
  const reversedCount = mapped.filter((item) => item.reversed).length;
  const question = intention.trim()
    ? `I have heard your question about ${intention.trim()}.`
    : "I have heard the concern behind this reading.";
  return [
    question,
    `The whole matter places its greatest weight on ${dominant}. This is not a collection of separate problems; it is one situation in which your choices, relationships, and responsibilities are affecting one another. The deeper work is to bring ${tension || "the competing demands before you"} into a more honest and workable relationship.`,
    `Some of what you are facing may be delayed or difficult to express clearly${reversedCount ? `; ${reversedCount} part(s) of the spread call for you to examine resistance, hesitation, or an inward struggle before acting` : ""}. Do not force a conclusion simply because you are tired of waiting. Separate what you know from what you fear, and pay attention to the pattern that repeats in your actual circumstances.`,
    "The direction forward is to act with care and self-respect. Put your energy where it can produce something lasting, speak plainly about what needs to change, and do not surrender your judgment to a symbolic reading. Let the insight help you see more clearly, then test it against the life you are actually living.",
  ].join("\n\n");
}
