export type ReadingMethod = "tarot" | "iching" | "lunar" | "angelic" | "unified";

export type CardSelection = {
  position: string;
  card: string;
  reversed: boolean;
};

export type CardInterpretation = {
  position: string;
  card: string;
  interpretation: string;
};

export type ActiveReading = {
  id: string;
  createdAt: string;
  method: ReadingMethod;
  spreadName: string;
  intention: string;
  cards: CardSelection[];
  initialReading: string;
  cardInterpretations?: CardInterpretation[];
};

export type CompanionMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
};
