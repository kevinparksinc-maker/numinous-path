import { SHEM_72_ANGELS } from "../shared/angelic-wisdom";
import { getLunarMansionCard } from "../shared/lunar-mansion";
import type { CardSelection, TarotIChingLine } from "../shared/reading";
import { getHexagramByPattern } from "./iching";

const HERMETIC_NAME_OVERRIDES: Record<string, string> = {
  "The Fool": "The Foolish Man",
  "The World": "The Universe",
  "Page of Wands": "Princess of Wands",
  "Page of Cups": "Princess of Cups",
  "Page of Swords": "Princess of Swords",
  "Page of Pentacles": "Princess of Pentacles",
};

/** Hermetic deck-facing titles while preserving stable stored Tarot card IDs. */
export function getHermeticTarotDisplayName(card: string): string {
  return HERMETIC_NAME_OVERRIDES[card] ?? card;
}

export type HermeticShemPair = {
  decanCard: string;
  sign: string;
  decan: number;
  longitudeStart: number;
  longitudeEnd: number;
  angels: Array<{ number: number; name: string; group: string; themes: string[] }>;
  provenance: "Hermetic Tarot decan/day-night angel cross-reference";
};

/**
 * The Hermetic Tarot publisher's guide identifies day and night decan angels
 * on its numbered Minor Arcana. Each 10-degree decan spans two 5-degree
 * Shem divisions. We resolve those divisions against Numinous's canonical
 * 72-name registry. This is an explicit decan cross-reference, not an
 * arbitrary one-angel-per-card assignment.
 */
export function getHermeticShemPair(card: string): HermeticShemPair | null {
  const decan = getLunarMansionCard(card);
  if (!decan) return null;
  const firstNumber = Math.floor(decan.longitudeStart / 5) + 1;
  const angels = [firstNumber, firstNumber + 1].map((number) => SHEM_72_ANGELS.find((angel) => angel.number === number));
  if (angels.some((angel) => !angel)) return null;
  return {
    decanCard: card,
    sign: decan.sign,
    decan: decan.decan,
    longitudeStart: decan.longitudeStart,
    longitudeEnd: decan.longitudeEnd,
    angels: angels.map((angel) => ({
      number: angel!.number,
      name: angel!.name,
      group: angel!.group,
      themes: angel!.themes,
    })),
    provenance: "Hermetic Tarot decan/day-night angel cross-reference",
  };
}

/**
 * Three fair six-sided dice are converted by parity into the traditional
 * three-coin outcomes (even=2, odd=3). The numerical total is never shown:
 * only the four line states are stored and displayed. This preserves the
 * traditional probabilities while giving yin and yang equal probability.
 */
export function castTarotIChingLine(random: () => number = Math.random): TarotIChingLine {
  const total = Array.from({ length: 3 }, () => {
    const die = Math.floor(random() * 6) + 1;
    return die % 2 === 0 ? 2 : 3;
  }).reduce((sum, value) => sum + value, 0);

  const state: TarotIChingLine["state"] =
    total === 6 ? "changing-yin" :
    total === 7 ? "stable-yang" :
    total === 8 ? "stable-yin" : "changing-yang";

  return {
    state,
    yang: state.endsWith("yang"),
    changing: state.startsWith("changing"),
    group: 1,
    position: 1,
  };
}

/** Assign one independent line to every Tarot card, grouped bottom-to-top in sixes. */
export function assignTarotIChingLines(cards: CardSelection[]): CardSelection[] {
  return cards.map((card, index) => ({
    ...card,
    ichingLine: {
      ...castTarotIChingLine(),
      group: Math.floor(index / 6) + 1,
      position: (index % 6) + 1,
    },
  }));
}

export type TarotHexagramGroup = {
  group: number;
  cards: CardSelection[];
  pattern: string;
  complete: boolean;
  primary: ReturnType<typeof getHexagramByPattern>;
  outcome: ReturnType<typeof getHexagramByPattern>;
  changingPositions: number[];
};

/**
 * Six consecutive Tarot positions form one hexagram. Lines are assembled
 * bottom-to-top in spread order. Incomplete groups remain visibly partial;
 * they are never mislabeled as a complete hexagram.
 */
export function buildTarotHexagramGroups(cards: CardSelection[]): TarotHexagramGroup[] {
  const lined = cards.filter((card) => card.ichingLine);
  const groups: TarotHexagramGroup[] = [];
  for (let offset = 0; offset < lined.length; offset += 6) {
    const groupCards = lined.slice(offset, offset + 6);
    const group = Math.floor(offset / 6) + 1;
    const pattern = groupCards.map((card) => card.ichingLine!.yang ? "1" : "0").join("");
    const complete = groupCards.length === 6;
    const changingPositions = groupCards
      .filter((card) => card.ichingLine!.changing)
      .map((card) => card.ichingLine!.position);
    const outcomePattern = pattern.split("").map((bit, index) =>
      changingPositions.includes(index + 1) ? (bit === "1" ? "0" : "1") : bit
    ).join("");
    groups.push({
      group,
      cards: groupCards,
      pattern,
      complete,
      primary: complete ? getHexagramByPattern(pattern) : null,
      outcome: complete ? getHexagramByPattern(outcomePattern) : null,
      changingPositions,
    });
  }
  return groups;
}

export function buildTarotIChingGroupContext(cards: CardSelection[]): string {
  return [
    "COMPLETE TAROT-GENERATED I CHING LINE REGISTER",
    ...buildTarotHexagramGroups(cards).map((group) => {
      const lineRegister = group.cards.map((card) =>
        "Line " + card.ichingLine!.position + " — " + card.card + ": " + card.ichingLine!.state
      ).join("; ");
      return group.complete
        ? "Group " + group.group + ": " + lineRegister + ". Primary hexagram: " + group.primary?.number + " " + group.primary?.name + " — " + group.primary?.title + ". Changing lines: " + (group.changingPositions.length ? group.changingPositions.join(", ") : "none") + ". Relating hexagram: " + group.outcome?.number + " " + group.outcome?.name + " — " + group.outcome?.title + "."
        : "Group " + group.group + " (partial): " + lineRegister + ". Only " + group.cards.length + " of six lines are present; do not invent a complete hexagram.";
    }),
  ].join("\n");
}

export function buildHermeticTarotContext(cards: CardSelection[]): string {
  const tarotCards = cards.filter((card) => !card.position.startsWith("I Ching") && !card.position.startsWith("Angelic Wisdom"));
  const cardEvidence = tarotCards.map((card) => {
    const pair = getHermeticShemPair(card.card);
    const line = card.ichingLine;
    const mansion = getLunarMansionCard(card.card);
    const overlay = mansion
      ? "Eligible astrological overlays: " + mansion.sign + " decan " + mansion.decan + " (" + mansion.longitudeStart + "°–" + mansion.longitudeEnd + "°); " + mansion.element + "; sign ruler " + mansion.signRuler + "; elemental-family ruler " + mansion.planetaryRuler + " (" + mansion.familySign + "). Nakshatra overlaps: " + mansion.nakshatras.map((item) => item.name + " " + item.sharePercent + "% (" + item.traits + ")").join("; ") + ". Arabic Manzil overlaps: " + mansion.manazil.map((item) => item.name + " " + item.sharePercent + "% (" + item.traits + ")").join("; ") + "."
      : "Nakshatra/decan/Manzil overlays: not applicable to this card; do not invent them.";
    return [
      card.position + ": " + card.card + " (Hermetic deck title: " + getHermeticTarotDisplayName(card.card) + ")",
      pair
        ? "Hermetic decan: " + pair.sign + " decan " + pair.decan + " (" + pair.longitudeStart + "°–" + pair.longitudeEnd + "°); day/night Shem angels: " + pair.angels.map((angel) => angel.name + " (#" + angel.number + ", " + angel.group + ")").join(" and ") + "."
        : "No 36-decan Shem pair is assigned to this card; do not invent one.",
      line
        ? "I Ching line: " + line.state + "; hexagram group " + line.group + ", line " + line.position + " (counted from the bottom)."
        : "No Tarot-generated I Ching line is attached.",
      overlay,
    ].join("\n");
  });
  const groupEvidence = buildTarotHexagramGroups(cards).map((group) => group.complete
    ? "I CHING GROUP " + group.group + ": Hexagram " + group.primary?.number + " " + group.primary?.name + " — " + group.primary?.title
      + "; changing lines: " + (group.changingPositions.length ? group.changingPositions.join(", ") : "none")
      + "; relating hexagram: " + group.outcome?.number + " " + group.outcome?.name + " — " + group.outcome?.title + "."
    : "I CHING GROUP " + group.group + ": " + group.cards.length + " of 6 lines supplied (" + group.pattern + "). This is a partial structure, not a complete hexagram.");
  return [
    "HERMETIC TAROT FOUNDATION — CARD-SPECIFIC EVIDENCE",
    "Use the Hermetic Tarot's Golden Dawn-derived correspondences as the Tarot foundation. The Shem pair is attached only where a numbered Minor Arcana decan supplies a defensible 10-degree correspondence. Do not force a Shem pair onto Major Arcana or court cards.",
    "Each Tarot card's I Ching line is independently dice-generated for this reading. The four states are stable yang, stable yin, changing yang, and changing yin. Interpret the line glyph/state, not a visible numerical casting value.",
    "Six Tarot cards form one complete hexagram. Construct lines bottom-to-top in spread order. Twelve cards form two separate hexagrams. Fewer than six lines are partial and must not be represented as a complete hexagram.",
    "The I Ching line is not permanently assigned to the Tarot card; the same card can receive a different line in another reading.",
    cardEvidence.join("\n\n"),
    groupEvidence.join("\n"),
  ].join("\n\n");
}
