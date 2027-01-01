/**
 * Angelic Wisdom reference index.
 * Core sequence follows the traditional 72 Shem HaMephorash angel list
 * as represented in Agrippa's occult tables. Transliteration varies by source.
 * This index deliberately separates the 72-fold core from McHenry's six
 * supplementary archangel cards. Deck-specific sigils, divine names and
 * guidebook wording should be verified against the physical guidebook before
 * being presented as exact Travis McHenry card metadata.
 */
export type AngelCard = {
  id: string;
  number: number;
  name: string;
  aliases: string[];
  group: string;
  groupNumber: number;
  themes: string[];
  tradition: "shem";
};

const names: Array<[string, string[]]> = [
  ["Vehuiah", ["Vehuaiah", "Vahaviah"]],
  ["Jeliel", ["Jelial", "Yeliel"]],
  ["Sitael", ["Saitel"]],
  ["Elemiah", ["Olmiah"]],
  ["Mahasiah", ["Mahasia"]],
  ["Lelahel", ["Iehahel"]],
  ["Achaiah", ["Achaia"]],
  ["Cahetel", ["Cahethel", "Cahet(h)el"]],
  ["Haziel", ["Aziel"]],
  ["Aladiah", ["Aladia"]],
  ["Lauviah", ["Lauiah"]],
  ["Hahaiah", ["Hahaia"]],
  ["Iezalel", ["Yezalel", "Iezalel"]],
  ["Mebahel", ["Mebahel"]],
  ["Hariel", ["Harhiel"]],
  ["Hakamiah", ["Hekamiah", "Hakamia"]],
  ["Lauviah II", ["Lauviah 2", "Lau"]],
  ["Caliel", ["Kaliel"]],
  ["Leuviah", ["Leviah"]],
  ["Pahaliah", ["Pahaliel"]],
  ["Nelchael", ["Nelkhael", "Nelebael"]],
  ["Yeiayel", ["Ieiael", "Yeyayel"]],
  ["Melahel", ["Melahel"]],
  ["Haheuiah", ["Hahuiah", "Haheuiah"]],
  ["Nith-Haiah", ["Nithaiah", "Nithhaiah"]],
  ["Haaiah", ["Haiaiah"]],
  ["Yerathel", ["Jerathel", "Yerathel"]],
  ["Seheiah", ["Seiaiah", "Seheiah"]],
  ["Reiyel", ["Reyiel", "Reuel"]],
  ["Omael", ["Ornael", "Omael"]],
  ["Lecabel", ["Lecabel"]],
  ["Vasariah", ["Vasaria"]],
  ["Yehuiah", ["Jehuiah", "Yehuiah"]],
  ["Lehahiah", ["Lahabiah", "Lehahiah"]],
  ["Chavakiah", ["Chevakiah", "Chavakhiah"]],
  ["Menadel", ["Mendial"]],
  ["Aniel", ["Anael"]],
  ["Haamiah", ["Hamia"]],
  ["Rehael", ["Rehahel"]],
  ["Ieiazel", ["Iezalel", "Ieiazel"]],
  ["Hahahel", ["Hahael"]],
  ["Mikael", ["Mikael", "Michael"]],
  ["Veuliah", ["Veuahiah", "Veuliah"]],
  ["Yelahiah", ["Ielahiah", "Yelahiah"]],
  ["Sealiah", ["Saliah"]],
  ["Ariel", ["Ariël"]],
  ["Asaliah", ["Asael"]],
  ["Mihael", ["Mihaël"]],
  ["Vehuel", ["Vehuiah"]],
  ["Daniel", ["Daniël"]],
  ["Hahasiah", ["Hahasya"]],
  ["Imamiah", ["Imamiah"]],
  ["Nanael", ["Nanaël"]],
  ["Nithael", ["Nithhaël"]],
  ["Mebahiah", ["Mebahya"]],
  ["Poiel", ["Poyel", "Poiel"]],
  ["Nemamiah", ["Nemamya"]],
  ["Yeialel", ["Yeyalel", "Yeialel"]],
  ["Harahel", ["Hararhel", "Harahel"]],
  ["Mitzrael", ["Mizrael", "Mitzrael"]],
  ["Umabel", ["Oumabel"]],
  ["Iah-hel", ["Iahhel", "Iah-hel"]],
  ["Anauel", ["Anuael", "Anauel"]],
  ["Mehiel", ["Mehiel"]],
  ["Damabiah", ["Damabya"]],
  ["Manakel", ["Manakel"]],
  ["Eyael", ["Eiael", "Eyael"]],
  ["Habuhiah", ["Habuhya"]],
  ["Rochel", ["Rochel"]],
  ["Jabamiah", ["Jabamya"]],
  ["Haiaiel", ["Haiael"]],
  ["Mumiah", ["Mumya"]],
];

/**
 * Concise, paraphrased thematic notes for the canonical 72. Attributes and
 * transliterations vary across sources; these are interpretive reference
 * themes, not guaranteed powers, invocations, sigils, or universal doctrine.
 * Reference used for this summary: Archan Publishing, "72 Shemhamphorasch
 * Angels" (page updated December 2025).
 */
const themes: string[][] = [
  ["wisdom", "initiative", "difficult undertakings", "arts and sciences"],
  ["diplomacy", "just victory", "social harmony", "vitality"],
  ["protection in adversity", "truth", "reliability", "refuge"],
  ["travel", "discovery", "diligence", "relief from distress"],
  ["peace", "learning", "occult philosophy", "study"],
  ["healing", "knowledge", "arts", "recognition"],
  ["patience", "nature's secrets", "learning", "perseverance"],
  ["blessing", "harvest", "protection", "spiritual aspiration"],
  ["mercy", "friendship", "reconciliation", "good faith"],
  ["healing", "restoration", "health", "successful undertakings"],
  ["victory", "reputation", "learning", "achievement"],
  ["refuge", "dreams", "hidden mysteries", "discretion"],
  ["friendship", "reconciliation", "fidelity", "learning"],
  ["justice", "truth", "liberty", "protection of the oppressed"],
  ["moral clarity", "arts and sciences", "purity", "knowledge"],
  ["leadership", "loyalty", "courage", "honor"],
  ["consolation", "revelation", "discipline", "music and literature"],
  ["justice", "truth", "innocence", "prompt aid"],
  ["memory", "intelligence", "grace under adversity", "modesty"],
  ["ethics", "morality", "spiritual vocation", "theology"],
  ["defense against slander", "astronomy", "mathematics", "study"],
  ["fortune", "commerce", "diplomacy", "discovery"],
  ["protection", "travel", "healing herbs", "medicine"],
  ["mercy", "sanctuary", "protection", "truth"],
  ["wisdom", "hidden mysteries", "occult study", "dreams"],
  ["justice", "truth", "diplomacy", "discreet action"],
  ["deliverance", "justice", "enlightenment", "peace"],
  ["protection", "health", "prudence", "good judgment"],
  ["truth", "liberation", "protection from visible and hidden opposition"],
  ["patience", "medicine", "healing", "animal care"],
  ["knowledge", "teaching", "mathematics", "agriculture"],
  ["justice", "memory", "eloquence", "legal defense"],
  ["discernment", "clarity", "exposing deception", "sound judgment"],
  ["calm", "mercy", "poise", "self-command"],
  ["reconciliation", "family", "contracts", "loyalty"],
  ["work", "livelihood", "stability", "release from unjust constraint"],
  ["courage", "victory", "learning", "innovation"],
  ["sacred order", "integrity", "spiritual knowledge", "protection"],
  ["healing", "health", "longevity", "family affection"],
  ["consolation", "freedom", "art", "literature"],
  ["faith", "dedication", "courage", "protection from slander"],
  ["travel safety", "uncovering conspiracies", "diplomacy", "discernment"],
  ["release from bondage", "victory", "leadership", "courage"],
  ["courage", "victory", "justice", "learning"],
  ["restoring dignity", "motivation", "humility", "learning"],
  ["revelation", "hidden treasures", "gratitude", "nature's secrets"],
  ["justice", "truth", "enlightenment", "esoteric knowledge"],
  ["peace", "union", "love", "inspiration"],
  ["generosity", "elevation", "diplomacy", "literature"],
  ["mercy", "consolation", "justice", "eloquence"],
  ["wisdom", "healing", "alchemy", "medicine"],
  ["liberation", "courage", "patience", "work"],
  ["contemplation", "high sciences", "meditation", "solitude"],
  ["legitimacy", "longevity", "leadership", "eloquence"],
  ["morality", "compassion", "consolation", "good deeds"],
  ["fulfillment", "modesty", "good fortune", "philosophy"],
  ["prosperity", "courage", "leadership", "endurance"],
  ["healing", "mental strength", "courage", "commerce"],
  ["learning", "books", "family", "business"],
  ["healing", "release from persecution", "longevity"],
  ["friendship", "affinity", "travel", "sincerity"],
  ["wisdom", "philosophy", "solitude", "tranquility"],
  ["commerce", "healing", "ingenuity", "protection"],
  ["protection", "knowledge", "teaching", "eloquence"],
  ["wisdom", "protection", "water", "successful ventures"],
  ["gentleness", "dreams", "healing", "discernment"],
  ["wisdom", "consolation", "transformation", "solitude"],
  ["healing", "health", "fertility", "agriculture"],
  ["restitution", "justice", "recovering what is lost"],
  ["transformation", "renewal", "spiritual progress", "philosophy"],
  ["courage", "liberation from oppression", "protection"],
  ["completion", "success", "healing", "longevity"],
];

const groups = [
  "Seraphim", "Cherubim", "Thrones", "Dominions",
  "Powers", "Virtues", "Principalities", "Archangels", "Angels",
];

export const SHEM_72_ANGELS: AngelCard[] = names.map(([name, aliases], index) => ({
  id: `shem-${String(index + 1).padStart(2, "0")}`,
  number: index + 1,
  name,
  aliases,
  group: groups[Math.floor(index / 8)],
  groupNumber: Math.floor(index / 8) + 1,
  themes: themes[index],
  tradition: "shem",
}));

export type SupplementaryArchangel = {
  id: string;
  name: string;
  tradition: "supplementary-archangel";
  note: string;
};

/** Six additional cards included in Travis McHenry's 78-card edition. */
export const MCHENRY_ARCHANGELS: SupplementaryArchangel[] = [
  { id: "archangel-michael", name: "Michael", tradition: "supplementary-archangel", note: "Supplementary archangel card; not one of the numbered 72." },
  { id: "archangel-metatron", name: "Metatron", tradition: "supplementary-archangel", note: "Supplementary archangel card; not one of the numbered 72." },
  { id: "archangel-gabriel", name: "Gabriel", tradition: "supplementary-archangel", note: "Supplementary archangel card; not one of the numbered 72." },
  { id: "archangel-haniel", name: "Haniel", tradition: "supplementary-archangel", note: "Supplementary archangel card; not one of the numbered 72." },
  { id: "archangel-samael", name: "Samael", tradition: "supplementary-archangel", note: "Supplementary archangel card; not one of the numbered 72." },
  { id: "archangel-uriel", name: "Uriel", tradition: "supplementary-archangel", note: "Supplementary archangel card; not one of the numbered 72." },
];

export const ANGELIC_WISDOM_DECK = [
  ...SHEM_72_ANGELS.map((angel) => ({ ...angel, cardType: "shem" as const })),
  ...MCHENRY_ARCHANGELS.map((angel) => ({ ...angel, cardType: "archangel" as const })),
];

export function findAngelCard(query: string) {
  const normalized = query.trim().toLowerCase();
  // Prefer canonical card names over aliases. "Michael" is a supplementary
  // archangel card, while "Mikael" is a distinct numbered Shem angel whose
  // historical transliteration list also includes "Michael".
  const exactName = ANGELIC_WISDOM_DECK.find((card) => card.name.toLowerCase() === normalized);
  if (exactName) return exactName;
  return ANGELIC_WISDOM_DECK.find((card) =>
    "aliases" in card && card.aliases.some((alias) => alias.toLowerCase() === normalized)
  );
}

export function drawAngelCards(count: number, includeArchangels = true): string[] {
  const deck = [...(includeArchangels ? ANGELIC_WISDOM_DECK : SHEM_72_ANGELS)];
  const drawn: string[] = [];
  while (drawn.length < count && deck.length) {
    const index = Math.floor(Math.random() * deck.length);
    drawn.push(deck.splice(index, 1)[0].name);
  }
  return drawn;
}

export function angelCardContext(name: string): string {
  const card = findAngelCard(name);
  if (!card) return "No verified angel reference metadata is available for this entry.";
  if ("number" in card) {
    return `Shem HaMephorash angel #${card.number}; traditional choir grouping: ${card.group} (group ${card.groupNumber} of 9). Paraphrased thematic associations from one reference: ${card.themes.join(", ")}. Names and attributions vary across sources; treat these as interpretive themes, not guaranteed powers or universal doctrine. Do not invent a sigil, divine name, astrological detail, or guidebook-specific office that is not supplied.`;
  }
  return `One of the six supplementary archangel cards in Travis McHenry's deck, outside the numbered 72: ${card.name}. Do not treat it as a member of the 72-fold sequence.`;
}
