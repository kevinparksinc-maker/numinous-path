export type ReadingMethod = "tarot" | "iching" | "lunar" | "angelic" | "unified";

export type TarotIChingLine = {
  state: "stable-yang" | "stable-yin" | "changing-yang" | "changing-yin";
  yang: boolean;
  changing: boolean;
  /** Hexagram group number within this spread, starting at 1. */
  group: number;
  /** Line position counted from the bottom, 1 through 6. */
  position: number;
};

export type CardSelection = {
  position: string;
  card: string;
  reversed: boolean;
  /** Present only for Tarot cards participating in the Hermetic I Ching layer. */
  ichingLine?: TarotIChingLine;
};

export type ActiveReading = {
  id: string;
  createdAt: string;
  method: ReadingMethod;
  spreadName: string;
  spreadDescription?: string;
  intention: string;
  cards: CardSelection[];
  initialReading: string;
};

export type CompanionMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
};
