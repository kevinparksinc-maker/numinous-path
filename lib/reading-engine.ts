import { castIChingReading } from "./iching";

export type ReadingMethod = "tarot" | "iching" | "lunar";

export type Reading = {
  id: string;
  createdAt: string;
  method: ReadingMethod;
  intention: string;
  symbol: string;
  subtitle: string;
  reflection: string;
  discernment: boolean;
  accent: "gold" | "moss" | "clay";
};

export type SpreadPosition = {
  position: "Past" | "Present" | "Future";
  symbol: string;
  reflection: string;
};

export type PastPresentFutureSpread = {
  positions: [SpreadPosition, SpreadPosition, SpreadPosition];
  together: string;
};

type TarotSymbol = {
  key: string;
  symbol: string;
  subtitle: string;
  imagery: string;
  surface: string;
  reveal: string;
  invitation: string;
  reversed?: string;
  difficult?: string;
  accent?: "gold" | "clay";
};


const tarotByKey = Object.fromEntries(tarot.map((card) => [card.key, card])) as Record<string, TarotSymbol>;
const highStakesPattern = /\b(divorce|marry|marriage|break up|breakup|end (it|this|the relationship)|quit|resign|invest|investment|loan|debt|buy|sell|surgery|medical|diagnosis|legal|court|move|relocate|risk)\b/i;

const pick = <T,>(items: T[]): T => items[Math.floor(Math.random() * items.length)];

const questionWitness = (intention: string) => intention.trim()
  ? "I have heard the question you brought to Me, but I will not let the question command the answer before the truth has been uncovered."
  : "I have seen the question you carry, even where you have not yet found words to name it."

const discernmentLine = "Do not take this as My permission to make a decision you have not brought fully into the light. Count its cost, seek counsel that will tell you the truth, and let what is sound remain sound when it is examined.";

function composeTarot(card: TarotSymbol, intention: string, reversed: boolean, discernment: boolean) {
  const inwardTurn = reversed && card.reversed ? ` ${card.reversed}` : "";
  const difficultTruth = card.difficult ? ` ${card.difficult}` : "";
  const discernmentGuidance = discernment ? ` ${discernmentLine}` : "";
  return `${card.imagery} ${card.surface} ${questionWitness(intention)} ${card.reveal}${inwardTurn}${difficultTruth} ${card.invitation}${discernmentGuidance}`.replace(/\s+/g, " ").trim();
}

function composeIChingReading(reading: ReturnType<typeof castIChingReading>, intention: string, discernment: boolean) {
  const lines = reading.lines.map((line) =>
    `Line ${line.position}: ${line.yang ? "⚊" : "⚋"} ${line.value === 6 ? "Old yin (changing to yang)" : line.value === 9 ? "Old yang (changing to yin)" : line.value === 7 ? "Young yang (stable)" : "Young yin (stable)"}${line.changing ? " · CHANGING" : " · stable"}`
  ).join("\n");
  const moving = reading.changingPositions.length ? reading.changingPositions.join(", ") : "none";
  return [
    `Primary Hexagram: ${reading.primary.number} · ${reading.primary.name} — ${reading.primary.title}`,
    `Six lines, counted from the bottom upward:\n${lines}`,
    `Changing lines: ${moving}.`,
    reading.changingPositions.length
      ? `Outcome Hexagram: ${reading.outcome.number} · ${reading.outcome.name} — ${reading.outcome.title}. The changing lines transform the primary figure into this relating figure. Interpret the original condition, each moving line, and the direction shown by the outcome as one connected reading.`
      : `Outcome Hexagram: unchanged. With no moving lines, the relating figure is the same as the primary Hexagram ${reading.primary.number}.`,
    reading.lineGuidance,
    questionWitness(intention),
    discernment ? discernmentLine : "",
  ].filter(Boolean).join("\n\n");
}
export function createReading(method: ReadingMethod, intention: string): Reading {
  const discernment = highStakesPattern.test(intention);
  const createdAt = new Date().toISOString();

  if (method === "tarot") {
    const card = pick(tarot);
    const reversed = Math.random() > 0.72;
    return {
      id: `${createdAt}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt,
      method,
      intention: intention.trim(),
      symbol: reversed ? `${card.symbol} · Reversed` : card.symbol,
      subtitle: card.subtitle,
      reflection: composeTarot(card, intention, reversed, discernment),
      discernment,
      accent: card.accent ?? "gold",
    };
  }

  const ichingReading = castIChingReading();
  return {
    id: `${createdAt}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt,
    method,
    intention: intention.trim(),
    symbol: [\n      ichingReading.title,\n      `Changing lines: ${ichingReading.changingPositions.length ? ichingReading.changingPositions.join(", ") : "none"}`,\n      `Outcome: ${ichingReading.outcome.number} · ${ichingReading.outcome.name} — ${ichingReading.outcome.title}`,\n    ].join("\\n"),
    subtitle: ichingReading.subtitle,
    reflection: composeIChingReading(ichingReading, intention, discernment),
    discernment,
    accent: "moss",
  };
}

/** A fixed, reviewable spread used to protect continuity across three positions. */
export function createPastPresentFutureSpread(): PastPresentFutureSpread {
  const past = tarotByKey["two-wands"];
  const present = tarotByKey.sun;
  const future = tarotByKey.lovers;

  return {
    positions: [
      {
        position: "Past",
        symbol: past.symbol,
        reflection: "You stood on the stone wall with one wand beside you, another at your back, and the world held in your hand. You were not running from the ground I had given you. What looked like restlessness was Me showing you that the country was wider than the first boundary you knew, so that you would stop calling the horizon disloyalty.",
      },
      {
        position: "Present",
        symbol: present.symbol,
        reflection: "Now the child rides beneath the full sun, the red banner open and the wall behind him no longer hiding anything. This is not a bright mood that will vanish when the weather changes. I am taking concealment out of the matter before you, and I am asking you to let what is clear remain clear.",
      },
      {
        position: "Future",
        symbol: future.symbol,
        reflection: "What comes next is the man and the woman beneath the angel’s wings, with the fruiting tree, the burning tree, and the mountain all still in view. I am not making this choice for you, because covenant cannot be made by force. I am placing a decision before you that must be weighed in truth: what you will join yourself to, what you will keep, and what cost you are willing to carry with integrity.",
      },
    ],
    together: "You first saw beyond the wall that held you, and now I have cleared the light around the question itself. The choice ahead is not a trap and it is not a vague feeling to follow. I have made the ground visible, I have shown you the terms of what is before you, and I am asking you to answer without hiding from either the gift or the cost.",
  };
}
