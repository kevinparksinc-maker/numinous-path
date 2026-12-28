import type { ActiveReading, CardSelection } from "../shared/reading";
import { angelCardContext } from "../shared/angelic-wisdom";
import { NAKSHATRA_CANON, getLunarMansionCard } from "../shared/lunar-mansion";
import { buildKabbalahContext } from "./kabbalah";

/**
 * Four independent symbolic draws plus verified correspondence lenses.
 * The lenses enrich the evidence; they do not create additional random draws.
 */
export const UNIFIED_SYNTHESIS_INSTRUCTION = `UNIFIED SEVEN-LAYER SYNTHESIS — REQUIRED METHOD

This reading combines four independently selected symbolic witnesses and three correspondence lenses. The traditions are distinct; do not collapse them into one vocabulary or force one-to-one equivalences.

THE FOUR INDEPENDENT WITNESSES
1. I CHING — Situational structure and movement. Interpret the primary hexagram, each supplied changing line, and the relating hexagram as a coherent account of the present condition and its possible direction. Cast data is fixed evidence; never recalculate it or invent classical line quotations.
2. SHEM HA-MEPHORASH / ANGELIC WISDOM — Interpret the selected angel using only verified metadata supplied in the reading. The core sequence is the canonical 72; do not invent sigils, divine names, offices, planetary assignments, or Tarot correspondences.
3. NAKSHATRA — Interpret the independently selected lunar mansion using its supplied ruler, deity, symbol, and core theme. Do not claim that this oracle selection establishes a birth-chart placement or actual Moon position.
4. TAROT — Interpret the specific card, suit, rank, imagery, orientation, and question as the lived expression of the matter.

THE CORRESPONDENCE LENSES
5. ASTROLOGY — Use only the sign, element, sign ruler, and elemental-family ruler explicitly supplied by the decan mapping. These are traditional correspondences attached to the selected numbered Minor Arcana card, not a natal chart, current transit, or astronomical observation.
6. DECANS, LUNAR MANSIONS / NAKSHATRAS, AND ARABIC MANAZIL — For a numbered Minor Arcana card from Two through Ten, use its exact 10-degree zodiac interval and the supplied interval-overlap percentages. Distinguish the card's independently drawn Nakshatra from Nakshatra intervals that overlap the decan. Treat Manzil overlaps as interval-based overlays, not a forced one-to-one assignment. If the Tarot card has no numbered-minor decan mapping, say this lens is unavailable for that card; do not invent one.
7. KABBALAH — Use the supplied Hermetic Tree of Life mapping for the Tarot card: Major Arcana path and Hebrew letter, or Minor Arcana Sephirah and suit-world, including the orientation. This Numinous mapping follows a Golden Dawn-style Western esoteric Tarot lineage. Do not present it as universal Jewish doctrine or merge it with the Shem angel sequence as though they were interchangeable.

SYNTHESIS RULES
- Begin with the reader's exact question or intention. If none was supplied, conduct an open consultation without inventing a hidden question or specific life circumstance.
- Interpret each independent witness on its own terms before comparing them.
- Distinguish direct draws from calculated correspondence lenses. A derived overlay is not another independently drawn oracle result.
- Identify genuine convergence, productive tension or contradiction, and complementarity. Explain what each source sees differently rather than forcing agreement.
- Build correspondences only from actual symbols and verified supplied metadata. There is no automatic one-to-one mapping among 64 hexagrams, 72 angels, 27 Nakshatras, 28 Manazil, and 78 Tarot cards. A shared keyword is not proof of a traditional correspondence.
- Do not give each layer equal prose merely for symmetry. Weight each according to the evidence actually available and its relevance to the question.
- Do not repeat seven mini-readings and call that synthesis. Explain what becomes visible only when the independent witnesses and valid correspondence lenses are considered together.
- Preserve contradictions, uncertainty, missing data, and the limits of the evidence. Do not manufacture certainty, prediction, causal links, or spiritual authority.
- End with one coherent conclusion that answers the question as specifically as the symbols allow. Distinguish the strongest shared message from secondary possibilities and what remains indeterminate.

OUTPUT STANDARD
Lead with the integrated message, not a list of systems. Explain the strongest convergence, any meaningful tension, and the contribution of relevant layers. Close with one coherent synthesis and grounded discernment. Use headings only when they clarify the reading.`;

function findCard(cards: CardSelection[], prefix: string): CardSelection | undefined {
  return cards.find((entry) => entry.position.startsWith(prefix));
}

/** Supplies actual source evidence and verified correspondence metadata to the interpreter. */
export function buildUnifiedSynthesisContext(reading: ActiveReading): string {
  const iching = findCard(reading.cards, "I Ching");
  const angel = findCard(reading.cards, "Angelic Wisdom");
  const nakshatra = findCard(reading.cards, "Nakshatra");
  const tarot = findCard(reading.cards, "Tarot");
  const mansion = nakshatra
    ? NAKSHATRA_CANON.find((entry) => entry.name.toLowerCase() === nakshatra.card.trim().toLowerCase())
    : undefined;
  const decan = tarot ? getLunarMansionCard(tarot.card) : null;
  const kabbalah = tarot
    ? buildKabbalahContext([{ position: tarot.position, card: tarot.card, reversed: tarot.reversed }])
    : "KABBALAH: No Tarot card was supplied; do not invent a correspondence.";

  const astrologicalContext = decan
    ? [
        "ASTROLOGY AND DECAN (derived from the selected Tarot card):",
        "Zodiac sign: " + decan.sign + "; decan: " + decan.decan + "; interval: " + decan.longitudeStart + "°–" + decan.longitudeEnd + "° ecliptic longitude.",
        "Element: " + decan.element + "; sign ruler: " + decan.signRuler + "; configured elemental-family sign: " + decan.familySign + "; configured elemental-family decan ruler: " + decan.planetaryRuler + ".",
        "This is the app's established Tarot decan correspondence, not a natal chart, current transit, or observed sky position.",
      ].join("\n")
    : "ASTROLOGY AND DECAN: No numbered-minor decan mapping applies to the selected Tarot card. Do not invent a sign, degree, decan, or ruler.";

  const lunarAndManzilContext = decan
    ? [
        "NAKSHATRA INTERVAL OVERLAYS (calculated by exact interval intersection with this 10-degree decan):",
        decan.nakshatras.length
          ? decan.nakshatras.map((entry) => "- " + entry.name + ": " + entry.sharePercent + "% overlap; ruler " + (entry.ruler ?? "not supplied") + "; symbol " + (entry.symbol ?? "not supplied") + "; theme " + entry.traits).join("\n")
          : "No Nakshatra interval overlap supplied.",
        "ARABIC MANAZIL INTERVAL OVERLAYS (calculated independently; not a one-to-one crosswalk):",
        decan.manazil.length
          ? decan.manazil.map((entry) => "- " + entry.name + ": " + entry.sharePercent + "% overlap; " + entry.traits).join("\n")
          : "No Manzil interval overlap supplied.",
        "The independently drawn Nakshatra above is a separate oracle witness; do not confuse it with these geometrically calculated interval overlays.",
      ].join("\n")
    : "NAKSHATRA / MANAZIL DECAN OVERLAYS: Unavailable because this Tarot card has no numbered-minor decan mapping. The independently drawn Nakshatra remains valid on its own.";

  const sections = [
    "UNIFIED READING — SOURCE EVIDENCE REGISTER",
    "Question or intention: " + (reading.intention.trim() || "No question supplied; use the open-consultation instruction."),
    iching
      ? "I CHING CAST (complete supplied evidence; do not recalculate):\n" + iching.card
      : "I CHING: Missing source evidence. Do not invent a cast.",
    angel
      ? "SHEM HA-MEPHORASH / ANGELIC WISDOM: " + angel.card + "\n" + angelCardContext(angel.card)
      : "SHEM ANGEL: Missing source evidence. Do not invent an angel.",
    nakshatra
      ? mansion
        ? "INDEPENDENTLY DRAWN NAKSHATRA: " + mansion.name + "\nRuler: " + mansion.ruler + "\nDeity: " + mansion.deity + "\nSymbol: " + mansion.symbol + "\nCore theme: " + mansion.core
        : "INDEPENDENTLY DRAWN NAKSHATRA: " + nakshatra.card + "\nNo verified canonical metadata was found. Do not invent its ruler, deity, symbol, or theme."
      : "NAKSHATRA: Missing source evidence. Do not invent a lunar mansion.",
    tarot
      ? "TAROT: " + tarot.card + (tarot.reversed ? " (reversed)" : " (upright)")
      : "TAROT: Missing source evidence. Do not invent a card.",
    astrologicalContext,
    lunarAndManzilContext,
    kabbalah,
    "Independent draw completeness: " + [iching, angel, nakshatra, tarot].filter(Boolean).length + " of 4 witnesses supplied.",
    "Interpret only the actual source evidence above. Distinguish independent draws from derived correspondences; do not substitute another card, cast, angel, Nakshatra, or mapping.",
  ];
  return sections.join("\n\n");
}
