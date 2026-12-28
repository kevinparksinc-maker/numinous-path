import { SHEM_72_ANGELS } from "../shared/angelic-wisdom";
import { TAROT_DECK } from "./tarot-spreads";
import { getHexagramByNumber } from "./iching";

export type UnifiedCardCorrespondence = {
  card: string;
  angelNumber: number;
  angelName: string;
  angelGroup: string;
  angelThemes: string[];
  hexagramNumber: number;
  hexagramName: string;
  hexagramTitle: string;
  angelRepeat: boolean;
  hexagramRepeat: boolean;
  rationale: string;
  provenance: "numinous-interpretive-crosswalk";
};

const ANGEL_NUMBERS: number[] = [1,31,26,30,16,20,48,44,15,62,70,14,19,67,34,9,3,6,12,45,69,72,4,22,33,2,17,21,49,43,3,50,5,7,8,11,10,38,23,37,19,35,26,47,6,53,13,18,68,54,21,32,40,28,29,39,57,52,41,60,46,71,66,42,8,25,59,36,24,56,65,58,64,55,61,27,63,51];
const HEXAGRAM_NUMBERS: number[] = [25,1,2,11,34,18,31,7,26,52,49,21,12,23,60,29,51,24,4,30,63,64,3,42,46,22,38,35,34,57,52,28,53,16,37,14,58,61,45,47,59,41,4,56,55,63,54,31,8,13,43,6,36,33,21,40,44,29,47,28,20,34,17,10,50,60,48,15,39,19,46,9,42,27,62,32,16,5];

/**
 * Tarot is the shared spine. These assignments are Numinous's curated
 * interpretive crosswalk, not a claim that the Tarot–angel or Tarot–hexagram
 * pairings are universally canonical. Every canonical Shem angel and every
 * King Wen hexagram appears; the controlled repeats create deliberate bridges.
 */
const ANGEL_REPEAT_NOTES: Record<number, string> = {
  3: "Sitael bridges the Tower's upheaval with the Nine of Wands' protective endurance.",
  6: "Lelahel bridges the Star's healing renewal with the Nine of Cups' well-being and fulfillment.",
  8: "Cahetel bridges the Queen of Wands' creative vitality with the Ace of Pentacles' blessing of a material beginning.",
  19: "Leuviah bridges the Hanged Man's grace through suspension with the Five of Cups' passage through sorrow and memory.",
  21: "Nelchael bridges the Six of Wands' victory with the Ace of Swords' defense of truth and clear judgment.",
  26: "Haaiah bridges the High Priestess' hidden wisdom with the Seven of Cups' need to discern among hidden possibilities.",
};

const HEXAGRAM_REPEAT_NOTES: Record<number, string> = {
  4: "Youthful Folly links the Moon's uncertainty with the Seven of Cups' untested possibilities.",
  16: "Enthusiasm links the Knight of Wands' momentum with the Queen of Pentacles' sustaining vitality.",
  21: "Biting Through links Justice's decisive discernment with the Five of Swords' conflict requiring clear judgment.",
  28: "Preponderance of the Great links the Ten of Wands and Ten of Swords through overload and the need for structural change.",
  29: "The Abysmal links the Devil's binding pattern with the Eight of Swords' fear and perceived confinement.",
  31: "Influence links the Lovers' attraction and choice with the Knight of Cups' relational approach.",
  34: "The Power of the Great links the Emperor's authority, Seven of Wands' defense, and Knight of Swords' forceful movement.",
  42: "Increase links the Two of Wands' planning with the Nine of Pentacles' accumulated gain.",
  46: "Pushing Upward links the Three of Wands' expansion with the Seven of Pentacles' patient growth.",
  47: "Oppression links the Four of Cups' stagnation with the Nine of Swords' mental pressure.",
  52: "Keeping Still links the Hermit's inward stillness with the Nine of Wands' guarded pause.",
  60: "Limitation links Temperance's measured balance with the Two of Pentacles' management of constraints.",
  63: "After Completion links Judgement's reckoning with the Ten of Cups' fulfilled cycle.",
};

const angelCounts = new Map<number, number>();
const hexagramCounts = new Map<number, number>();
for (const number of ANGEL_NUMBERS) angelCounts.set(number, (angelCounts.get(number) ?? 0) + 1);
for (const number of HEXAGRAM_NUMBERS) hexagramCounts.set(number, (hexagramCounts.get(number) ?? 0) + 1);

export const UNIFIED_TAROT_CROSSWALK: UnifiedCardCorrespondence[] = TAROT_DECK.map((card, index) => {
  const angelNumber = ANGEL_NUMBERS[index];
  const hexagramNumber = HEXAGRAM_NUMBERS[index];
  const angel = SHEM_72_ANGELS.find((entry) => entry.number === angelNumber);
  const hexagram = getHexagramByNumber(hexagramNumber);
  if (!angel || !hexagram) throw new Error("Incomplete Unified Oracle crosswalk for " + card);
  return {
    card,
    angelNumber,
    angelName: angel.name,
    angelGroup: angel.group,
    angelThemes: angel.themes,
    hexagramNumber,
    hexagramName: hexagram.name,
    hexagramTitle: hexagram.title,
    angelRepeat: (angelCounts.get(angelNumber) ?? 0) > 1,
    hexagramRepeat: (hexagramCounts.get(hexagramNumber) ?? 0) > 1,
    rationale: [
      ANGEL_REPEAT_NOTES[angelNumber] && (angelCounts.get(angelNumber) ?? 0) > 1 ? ANGEL_REPEAT_NOTES[angelNumber] : null,
      HEXAGRAM_REPEAT_NOTES[hexagramNumber] && (hexagramCounts.get(hexagramNumber) ?? 0) > 1 ? HEXAGRAM_REPEAT_NOTES[hexagramNumber] : null,
      "The Tarot archetype remains primary; the Shem angel contributes a virtue/quality lens and the hexagram contributes a situational-change lens. Compare their themes in the exact spread position rather than assuming they are identical.",
    ].filter(Boolean).join(" "),
    provenance: "numinous-interpretive-crosswalk",
  };
});

export function getUnifiedCardCorrespondence(card: string): UnifiedCardCorrespondence | null {
  return UNIFIED_TAROT_CROSSWALK.find((entry) => entry.card === card) ?? null;
}

export function getUnifiedCrosswalkAudit() {
  const angelNumbers = new Set(ANGEL_NUMBERS);
  const hexagramNumbers = new Set(HEXAGRAM_NUMBERS);
  return {
    tarotCards: UNIFIED_TAROT_CROSSWALK.length,
    uniqueTarotCards: new Set(UNIFIED_TAROT_CROSSWALK.map((entry) => entry.card)).size,
    uniqueAngels: angelNumbers.size,
    angelPlacements: ANGEL_NUMBERS.length,
    repeatedAngelPlacements: ANGEL_NUMBERS.length - angelNumbers.size,
    missingAngels: Array.from({ length: 72 }, (_, index) => index + 1).filter((number) => !angelNumbers.has(number)),
    uniqueHexagrams: hexagramNumbers.size,
    hexagramPlacements: HEXAGRAM_NUMBERS.length,
    repeatedHexagramPlacements: HEXAGRAM_NUMBERS.length - hexagramNumbers.size,
    missingHexagrams: Array.from({ length: 64 }, (_, index) => index + 1).filter((number) => !hexagramNumbers.has(number)),
  };
}

export function getUnifiedCrosswalkNote(card: string): string {
  const entry = getUnifiedCardCorrespondence(card);
  return entry?.rationale ?? "No Tarot crosswalk applies.";
}
