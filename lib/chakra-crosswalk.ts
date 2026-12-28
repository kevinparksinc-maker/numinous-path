/**
 * Chakra correspondence layer for the Tarot-centered Numinous Unified Oracle.
 *
 * These are Numinous interpretive correspondences, not universal or historically
 * fixed Tarot–chakra attributions. Primary and secondary centers are explicit,
 * deterministic, and accompanied by a rationale so the layer can be audited.
 */
import { TAROT_DECK } from "./tarot-spreads";

export type ChakraName =
  | "Root" | "Sacral" | "Solar Plexus" | "Heart"
  | "Throat" | "Third Eye" | "Crown";

export type ChakraCardCorrespondence = {
  card: string;
  primary: ChakraName;
  secondary: ChakraName[];
  rationale: string;
  provenance: "numinous-interpretive-chakra-crosswalk";
};

export const CHAKRA_REFERENCE: Record<ChakraName, { sanskrit: string; focus: string }> = {
  "Root": { sanskrit: "Muladhara", focus: "embodiment, safety, stability, survival, material ground" },
  "Sacral": { sanskrit: "Svadhisthana", focus: "feeling, desire, creativity, pleasure, relational flow" },
  "Solar Plexus": { sanskrit: "Manipura", focus: "agency, will, confidence, boundaries, directed action" },
  "Heart": { sanskrit: "Anahata", focus: "love, compassion, grief, connection, integration" },
  "Throat": { sanskrit: "Vishuddha", focus: "truth, expression, communication, naming, discernment" },
  "Third Eye": { sanskrit: "Ajna", focus: "insight, pattern recognition, intuition, perspective" },
  "Crown": { sanskrit: "Sahasrara", focus: "meaning, spiritual orientation, transcendence, unity" },
};

const MAJOR: Record<string, { primary: ChakraName; secondary?: ChakraName[]; rationale: string }> = {
  "The Fool": { primary: "Crown", secondary: ["Root"], rationale: "openness to the unknown becomes a lived step into experience" },
  "The Magician": { primary: "Solar Plexus", secondary: ["Throat"], rationale: "will and focused expression turn possibility into action" },
  "The High Priestess": { primary: "Third Eye", secondary: ["Crown"], rationale: "quiet perception opens insight into what is not yet visible" },
  "The Empress": { primary: "Sacral", secondary: ["Heart"], rationale: "creative fertility and care move through feeling and connection" },
  "The Emperor": { primary: "Root", secondary: ["Solar Plexus"], rationale: "structure creates security and gives authority a grounded form" },
  "The Hierophant": { primary: "Throat", secondary: ["Crown"], rationale: "teachings and inherited wisdom are transmitted through voice and meaning" },
  "The Lovers": { primary: "Heart", secondary: ["Sacral"], rationale: "relationship and choice ask for honest connection and felt alignment" },
  "The Chariot": { primary: "Solar Plexus", secondary: ["Root"], rationale: "disciplined will directs opposing drives toward a chosen course" },
  "Strength": { primary: "Heart", secondary: ["Solar Plexus"], rationale: "compassion regulates instinct without surrendering inner strength" },
  "The Hermit": { primary: "Third Eye", secondary: ["Crown"], rationale: "solitude refines perception and reveals guiding meaning" },
  "Wheel of Fortune": { primary: "Crown", secondary: ["Solar Plexus"], rationale: "larger cycles challenge personal agency and invite perspective" },
  "Justice": { primary: "Throat", secondary: ["Heart"], rationale: "truth is named clearly and weighed with proportion" },
  "The Hanged Man": { primary: "Third Eye", secondary: ["Crown"], rationale: "surrender changes perspective and opens a different understanding" },
  "Death": { primary: "Root", secondary: ["Crown"], rationale: "an ending alters the ground of life and makes transformation unavoidable" },
  "Temperance": { primary: "Heart", secondary: ["Sacral"], rationale: "opposites are blended into a more integrated emotional and relational state" },
  "The Devil": { primary: "Root", secondary: ["Sacral"], rationale: "attachment, appetite, and bondage are examined at the level of embodied desire" },
  "The Tower": { primary: "Root", secondary: ["Throat"], rationale: "a destabilized foundation exposes truths that can no longer remain unspoken" },
  "The Star": { primary: "Heart", secondary: ["Crown"], rationale: "renewed trust and healing reconnect the person with hope and meaning" },
  "The Moon": { primary: "Third Eye", secondary: ["Sacral"], rationale: "uncertain perception moves through dreams, instinct, and emotional tides" },
  "The Sun": { primary: "Solar Plexus", secondary: ["Heart"], rationale: "vitality and confidence become visible as warmth, joy, and openness" },
  "Judgement": { primary: "Throat", secondary: ["Crown"], rationale: "a call is heard, truth is answered, and a larger purpose becomes clear" },
  "The World": { primary: "Crown", secondary: ["Root"], rationale: "completion unites spiritual meaning with embodied arrival" },
};

const SUIT_PRIMARY: Record<string, ChakraName> = {
  Wands: "Solar Plexus",
  Cups: "Sacral",
  Swords: "Throat",
  Pentacles: "Root",
};

const SUIT_SECONDARY: Record<string, ChakraName> = {
  Wands: "Heart",
  Cups: "Heart",
  Swords: "Third Eye",
  Pentacles: "Solar Plexus",
};

const RANK_SECONDARY: Record<string, string[]> = {
  Ace: ["beginnings and raw potential"],
  Two: ["choice and polarity"],
  Three: ["growth and expression"],
  Four: ["stability and containment"],
  Five: ["disruption and challenge"],
  Six: ["restoration and exchange"],
  Seven: ["testing and discernment"],
  Eight: ["discipline and sustained movement"],
  Nine: ["maturation and inner resources"],
  Ten: ["culmination and consequences"],
  Page: ["learning and emerging capacity"],
  Knight: ["directed pursuit and movement"],
  Queen: ["embodied mastery and receptivity"],
  King: ["responsibility and mature expression"],
};

const MINOR_SECONDARY: Record<string, ChakraName[]> = {
  "Two of Cups": ["Heart"], "Three of Cups": ["Heart"], "Six of Cups": ["Heart"],
  "Nine of Cups": ["Heart"], "Ten of Cups": ["Heart"], "Queen of Cups": ["Heart"],
  "King of Cups": ["Heart"],
  "Two of Swords": ["Third Eye"], "Six of Swords": ["Third Eye"],
  "Seven of Swords": ["Third Eye"], "Nine of Swords": ["Third Eye"],
  "Queen of Swords": ["Third Eye"], "King of Swords": ["Third Eye"],
  "Three of Wands": ["Heart"], "Six of Wands": ["Heart"],
  "Nine of Wands": ["Heart"], "Queen of Wands": ["Heart"],
  "Ten of Pentacles": ["Solar Plexus"], "Six of Pentacles": ["Solar Plexus"],
  "Eight of Pentacles": ["Solar Plexus"], "King of Pentacles": ["Solar Plexus"],
};

function buildEntry(card: string): ChakraCardCorrespondence {
  const major = MAJOR[card];
  if (major) {
    return {
      card, primary: major.primary, secondary: major.secondary ?? [],
      rationale: major.rationale,
      provenance: "numinous-interpretive-chakra-crosswalk",
    };
  }
  const match = /^(Ace|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten|Page|Knight|Queen|King) of (Wands|Cups|Swords|Pentacles)$/.exec(card);
  if (!match) throw new Error("No chakra correspondence defined for Tarot card: " + card);
  const [, rank, suit] = match;
  const primary = SUIT_PRIMARY[suit];
  const secondary = MINOR_SECONDARY[card] ?? (rank === "Ace" || rank === "Page" ? [] : [SUIT_SECONDARY[suit]]);
  const uniqueSecondary = secondary.filter((name) => name !== primary);
  return {
    card, primary, secondary: uniqueSecondary,
    rationale: `${suit} expresses ${CHAKRA_REFERENCE[primary].focus}; ${rank.toLowerCase()} adds ${RANK_SECONDARY[rank].join(" and ")}.`,
    provenance: "numinous-interpretive-chakra-crosswalk",
  };
}

export const UNIFIED_CHAKRA_CROSSWALK: ChakraCardCorrespondence[] =
  TAROT_DECK.map(buildEntry);

export function getChakraCardCorrespondence(card: string): ChakraCardCorrespondence | null {
  return UNIFIED_CHAKRA_CROSSWALK.find((entry) => entry.card === card) ?? null;
}

export function chakraCardContext(card: string): string {
  const entry = getChakraCardCorrespondence(card);
  if (!entry) return "CHAKRA LAYER: No Tarot chakra mapping supplied; do not invent one.";
  const primary = CHAKRA_REFERENCE[entry.primary];
  const secondary = entry.secondary.map((name) =>
    `${name} / ${CHAKRA_REFERENCE[name].sanskrit}: ${CHAKRA_REFERENCE[name].focus}`
  );
  return [
    `Primary chakra: ${entry.primary} / ${primary.sanskrit} — ${primary.focus}.`,
    secondary.length ? `Secondary chakra lens: ${secondary.join("; ")}.` : "Secondary chakra lens: none assigned.",
    `Mapping rationale: ${entry.rationale}`,
    "This is a Numinous interpretive correspondence, not a universal historical Tarot attribution or a diagnosis of the reader's energy.",
  ].join("\n");
}

export function getChakraCrosswalkAudit() {
  const names = Object.keys(MAJOR);
  return {
    tarotCards: UNIFIED_CHAKRA_CROSSWALK.length,
    uniqueTarotCards: new Set(UNIFIED_CHAKRA_CROSSWALK.map((entry) => entry.card)).size,
    mappedMajors: names.length,
    missingCards: TAROT_DECK.filter((card) => !getChakraCardCorrespondence(card)),
    chakraCoverage: Object.keys(CHAKRA_REFERENCE).filter((chakra) =>
      UNIFIED_CHAKRA_CROSSWALK.some((entry) => entry.primary === chakra || entry.secondary.includes(chakra as ChakraName))
    ),
  };
}
