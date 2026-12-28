import { castIChingReading } from "./iching";
import { angelCardContext, drawAngelCards } from "../shared/angelic-wisdom";

export type ReadingMethod = "tarot" | "iching" | "lunar" | "angelic" | "unified";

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
  surface: string;
  reveal: string;
  invitation: string;
  reversed?: string;
  difficult?: string;
  accent?: "gold" | "clay";
};


const tarot: TarotSymbol[] = [
  {
    key: "two-wands",
    symbol: "Two of Wands",
    subtitle: "A wider horizon and a deliberate choice",
    surface: "You may call that restlessness, as though the ground I have already given you could never be enough.",
    reveal: "It is not contempt for what you have. I am showing you that the territory is larger than the place where you first learned to stand, and I am making you see both the inheritance you keep and the horizon you may enter.",
    invitation: "Do not name fear prudence, and do not name appetite a calling. Count the cost of each road, keep faith with what has been entrusted to you, and choose with your eyes open.",
    reversed: "When this image turns inward, the hand that holds the world closes around it. I am not withholding the road from you; I am showing you where you want certainty before you will accept responsibility.",
  },
  {
    key: "sun",
    symbol: "The Sun",
    subtitle: "Clarity and renewed confidence",
    surface: "You may distrust this brightness because you have learned to expect every clear day to close again.",
    reveal: "This is not a passing high, and I am not asking you to pretend the shadows never existed. I am taking concealment out of the room so you can see what has been true without fear speaking over it.",
    invitation: "Walk in the light I have opened. Do not return to old confusion merely because it is familiar, and do not hide a gift I have made plain.",
  },
  {
    key: "lovers",
    symbol: "The Lovers",
    subtitle: "Values, commitment, and a consequential choice",
    surface: "You may think this is only about desire, or hope that the choice before you will decide itself if you wait long enough.",
    reveal: "It is not an accident of feeling. I am showing you covenant: what you will join yourself to, what truth you will keep between you, and what freedom becomes when it is given a name and a cost.",
    invitation: "I have put a real choice in front of you. Do not treat it lightly, and do not surrender it to fear; bring it into the light, weigh what it binds, and answer with integrity.",
  },
  {
    key: "eight-cups",
    symbol: "Eight of Cups",
    subtitle: "Leaving what no longer sustains you",
    surface: "You may call this leaving failure because nothing in those cups is empty and no one else can see why you would walk away.",
    reveal: "It is not failure to leave a table that can no longer feed the thing I have called alive in you. I am not teaching you contempt for what was given; I am teaching you to recognize when a former provision has completed its work.",
    invitation: "Go without slandering what you leave behind. Carry gratitude for the cups that held you, and keep walking until the higher ground is no longer only a shape in the dark.",
    reversed: "When the figure turns back toward the cups, I am not accusing you of weakness. I am showing you the agreement you keep renewing with what has already finished, because the mountain asks more of you than the table does.",
  },
  {
    key: "ace-swords",
    symbol: "Ace of Swords",
    subtitle: "Truth and decisive clarity",
    surface: "You may call this a hard decision because the truth before you has an edge and will cut through an arrangement you have learned to live inside.",
    reveal: "It is not cruelty that the blade separates. I am bringing the matter into the light so that what is false cannot keep borrowing the language of peace.",
    invitation: "Use the truth cleanly. Do not wield it to wound, and do not sheath it because someone prefers the fog; let it make a straight path where speech has been divided.",
  },
  {
    key: "hermit",
    symbol: "The Hermit",
    subtitle: "Reflection and independent judgment",
    surface: "You may think I have taken you away from the crowd because you have missed your moment or because you must solve everything alone.",
    reveal: "This is not exile for its own sake. I have set the lamp in your hand so you will stop borrowing light from voices that cannot name the road I have given you.",
    invitation: "Keep the staff in the ground and let the lamp do its proper work. I am not demanding that you see the whole mountain; I am asking you to walk faithfully through the ground it reveals.",
    reversed: "When the lantern turns back upon itself, solitude becomes a wall instead of a lamp. I am not calling you to disappear; I am asking you to stop making isolation sound like wisdom.",
  },
  {
    key: "temperance",
    symbol: "Temperance",
    subtitle: "Balance through patient adjustment",
    surface: "You may think the strain you feel means you must choose one side of your life and abandon the other.",
    reveal: "It is not division I am asking of you. I am making a measured thing between water and earth, desire and duty, grief and gratitude, so that neither cup is emptied by haste.",
    invitation: "Do not spill yourself to prove you are faithful. Keep the stream moving, keep each foot where it belongs, and let what I am joining take the time required to become whole.",
  },
  {
    key: "death",
    symbol: "Death",
    subtitle: "An ending and the work of transition",
    surface: "You may call this ruin because something you trusted has fallen in the road and the old authority no longer stands where it stood.",
    reveal: "It is not My punishment, and I will not call the loss small. I am bringing an ending to what cannot be carried into the country beyond the river, even when part of you still asks the dead order to rise.",
    invitation: "Mourn without bargaining for a false return. Receive the flowers for what they are, face the river, and do not mistake the breaking of an old kingdom for the end of My keeping.",
    difficult: "I will not make this ending decorative so that it becomes easier to accept. Name what is gone, let the grief be honest, and do not build another altar to what I have closed.",
    accent: "clay",
  },
];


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
  return `${card.surface} ${questionWitness(intention)} ${card.reveal}${inwardTurn}${difficultTruth} ${card.invitation}${discernmentGuidance}`.replace(/\s+/g, " ").trim();
}

function composeIChingReading(reading: ReturnType<typeof castIChingReading>, intention: string, discernment: boolean) {
  const condition = reading.primary.title.toLowerCase();
  const direction = reading.changingPositions.length
    ? `The situation is moving toward a different condition: ${reading.outcome.title.toLowerCase()}. That direction is not a promise about the future; it shows what the present pattern may become if the current pressures continue.`
    : "The present condition is not changing through this cast. Do not force a new storyline onto it; the work is to understand what is already established and respond to it wisely.";
  const discernmentGuidance = discernment ? ` ${discernmentLine}` : "";
  return `${questionWitness(intention)} The central condition is ${condition}. The important question is what this situation is asking of you now: where patience is needed, where a direct response is overdue, and what facts must be faced before you act. ${direction} Do not treat uncertainty as proof that nothing is happening, but do not turn a symbolic direction into certainty either. Look at the real people, choices, and consequences involved, and choose the next step you can stand behind.${discernmentGuidance}`.replace(/\\s+/g, " ").trim();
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

  if (method === "angelic") {
    const angel = drawAngelCards(1, true)[0];
    return {
      id: `${createdAt}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt,
      method,
      intention: intention.trim(),
      symbol: angel,
      subtitle: "An angelic symbol for the matter before you",
      reflection: `The selected angel is ${angel}. ${angelCardContext(angel)} This is a symbolic selection; its full contextual interpretation belongs to the Angelic Wisdom reading and Companion.`,
      discernment,
      accent: "moss",
    };
  }

  const ichingReading = castIChingReading();
  return {
    id: `${createdAt}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt,
    method,
    intention: intention.trim(),
    symbol: "I Ching",
    subtitle: "A unified reading of the present condition and its direction",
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
        reflection: "You had reached the limit of a familiar way of living, and the desire for a wider future was not proof that you were ungrateful. I was asking you to recognize the possibilities already within reach and take responsibility for choosing among them.",
      },
      {
        position: "Present",
        symbol: present.symbol,
        reflection: "Now the truth of the matter is becoming harder to avoid. This is not a passing mood or a moment of optimism. I am asking you to recognize what is clear, stop giving old confusion authority over your choices, and act with honesty.",
      },
      {
        position: "Future",
        symbol: future.symbol,
        reflection: "What comes next is a consequential choice about what you will commit yourself to and what values you will protect. I will not make that choice for you. Weigh what each path asks of you, what it makes possible, and what cost you are willing to carry with integrity.",
      },
    ],
    together: "You first saw beyond the wall that held you, and now I have cleared the light around the question itself. The choice ahead is not a trap and it is not a vague feeling to follow. I have made the ground visible, I have shown you the terms of what is before you, and I am asking you to answer without hiding from either the gift or the cost.",
  };
}
