export type ReadingMethod = "tarot" | "iching" | "lunar";

export type CardSelection = {
  position: string;
  card: string;
  reversed: boolean;
};

export type ActiveReading = {
  id: string;
  createdAt: string;
  method: ReadingMethod;
  spreadName: string;
  intention: string;
  cards: CardSelection[];
  initialReading: string;
  /** Hermetic Tree of Life correspondence overlay; enabled by default for Tarot and Lunar readings. */
  kabbalahLayer?: boolean;
};

export type CompanionMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
};
