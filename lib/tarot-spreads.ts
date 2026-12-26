export type TarotSpread = {
  id: string;
  name: string;
  description: string;
  positions: string[];
  accent: "gold" | "moss" | "clay" | "ink";
};

export const TAROT_SPREADS: TarotSpread[] = [
  {
    id: "one-card",
    name: "One Card",
    description: "One image for the matter before you.",
    positions: ["The matter"],
    accent: "gold",
  },
  {
    id: "three-card",
    name: "Three Card",
    description: "What is known, what is hidden, what must be done.",
    positions: ["What is known", "What is hidden", "What must be done"],
    accent: "moss",
  },
  {
    id: "past-present-future",
    name: "Past · Present · Future",
    description: "The ground you left, what is uncovered now, and what comes next.",
    positions: ["Past", "Present", "Future"],
    accent: "gold",
  },
  {
    id: "relationship",
    name: "Relationship",
    description: "You, the other, the bond, and what asks to be faced.",
    positions: ["You", "The other", "The bond", "What must be faced"],
    accent: "clay",
  },
  {
    id: "celtic-cross",
    name: "Celtic Cross",
    description: "A ten-card map for the whole matter and its horizon.",
    positions: ["The heart of it", "What crosses it", "What is beneath", "What is behind", "What is above", "What approaches", "Your stance", "The field around you", "Hope and fear", "Where it is leading"],
    accent: "ink",
  },
  {
    id: "tree-of-life",
    name: "Tree of Life",
    description: "A ten-position Kabbalistic map from source and intention into lived reality.",
    positions: ["Keter · Source", "Chokmah · First impulse", "Binah · Understanding", "Chesed · Expansion", "Geburah · Boundary", "Tiphareth · Integration", "Netzach · Desire", "Hod · Thought", "Yesod · Foundation", "Malkuth · Embodiment"],
    accent: "gold",
  },
  {
    id: "decision",
    name: "The Decision",
    description: "See the two paths, their costs, and the wiser next step.",
    positions: ["The real question", "Path A", "Path B", "What each path costs", "The wiser next step"],
    accent: "moss",
  },
  {
    id: "relationship-deep-dive",
    name: "Relationship Deep Dive",
    description: "Explore each side, the shared pattern, and what can change.",
    positions: ["Your position", "Their observable position", "The bond between you", "What is unspoken or unclear", "The repeating pattern", "What can improve the connection"],
    accent: "clay",
  },
  {
    id: "career-purpose",
    name: "Work & Purpose",
    description: "Read the present work situation, strengths, obstacles, and direction.",
    positions: ["Current situation", "Your strongest resource", "The main obstacle", "What is developing", "What needs to be learned", "The next practical move"],
    accent: "ink",
  },
  {
    id: "shadow-work",
    name: "Shadow & Integration",
    description: "Bring a hidden pattern into view without turning it into a judgment.",
    positions: ["What you consciously see", "What is being avoided", "The root pattern", "What the pattern protects", "How to integrate it"],
    accent: "clay",
  },
  {
    id: "seven-point-crossroads",
    name: "Seven-Point Crossroads",
    description: "A broader view of competing forces and the choice ahead.",
    positions: ["Where you stand", "What supports you", "What resists you", "What you cannot see yet", "The cost of staying", "The cost of changing", "The direction to examine"],
    accent: "gold",
  },
  {
    id: "healing-and-renewal",
    name: "Healing & Renewal",
    description: "A gentle spread for recovery, resilience, and rebuilding.",
    positions: ["What needs care", "What has been carrying you", "What is ready to be released", "Where support can be found", "What can be rebuilt", "The next kind step"],
    accent: "moss",
  },
  {
    id: "horseshoe",
    name: "Seven-Card Horseshoe",
    description: "Trace the matter through influences, turning points, and likely direction.",
    positions: ["Past influence", "Present condition", "Hidden influence", "Obstacle", "Outside influence", "Advice", "Possible direction"],
    accent: "ink",
  },
];

const majors = [
  "The Fool", "The Magician", "The High Priestess", "The Empress", "The Emperor", "The Hierophant", "The Lovers", "The Chariot", "Strength", "The Hermit", "Wheel of Fortune", "Justice", "The Hanged Man", "Death", "Temperance", "The Devil", "The Tower", "The Star", "The Moon", "The Sun", "Judgement", "The World",
];

const ranks = ["Ace", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Page", "Knight", "Queen", "King"];
const suits = ["Wands", "Cups", "Swords", "Pentacles"];

export const TAROT_DECK = [
  ...majors,
  ...suits.flatMap((suit) => ranks.map((rank) => `${rank} of ${suit}`)),
];

export function drawCards(count: number): string[] {
  const deck = [...TAROT_DECK];
  const cards: string[] = [];

  while (cards.length < count && deck.length > 0) {
    const index = Math.floor(Math.random() * deck.length);
    cards.push(deck.splice(index, 1)[0]);
  }

  return cards;
}
