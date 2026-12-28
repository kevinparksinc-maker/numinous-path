import type { ActiveReading, CardSelection } from "../shared/reading";
import { angelCardContext } from "../shared/angelic-wisdom";
import { getLunarMansionCard } from "../shared/lunar-mansion";
import { buildKabbalahContext } from "./kabbalah";
import { getHexagramByNumber } from "./iching";
import { getUnifiedCardCorrespondence, getUnifiedCrosswalkNote } from "./unified-crosswalk";

/**
 * Tarot-centered synthesis: every Tarot position activates a deterministic
 * angel and hexagram crosswalk; one independent live I Ching cast describes
 * the consultation's movement. Eligible Minor Arcana receive light overlays.
 */
export const UNIFIED_SYNTHESIS_INSTRUCTION = `NUMINOUS UNIFIED ORACLE — TAROT-CENTERED SYNTHESIS

CORE ARCHITECTURE
Tarot is the shared 78-card backbone. Every Tarot card in every spread position activates its assigned canonical Shem angel and King Wen hexagram through Numinous's deterministic interpretive crosswalk. These mappings are stable evidence, not new random draws. The 72 canonical Shem angels appear across 78 Tarot cards with six deliberate secondary placements; all 64 King Wen hexagrams appear with fourteen deliberate secondary placements.

The Tarot–angel and Tarot–hexagram pairings are Numinous interpretive correspondences. Do not present them as universally accepted historical attributions or confuse them with the independent historical traditions of the Shem HaMephorash, I Ching, Tarot, Hermetic Kabbalah, or Vedic astrology. Interpret each tradition in its own terms.

THE ACTIVE LAYERS
1. TAROT — The selected Tarot card is the primary witness for its exact spread position. Interpret its identity, suit, rank, imagery, orientation, and relationship to the reader's exact question and the other positions.
2. SHEM HA-MEPHORASH — Activate the mapped angel for each Tarot card. Use the supplied canonical name, number, and choir metadata. The core is exactly 72 angels. Six supplementary archangel cards from the Angel Tarot deck are not part of this sequence and are not substitutes for Shem angels. Do not invent sigils, divine names, offices, planetary assignments, or guidebook quotations.
3. MAPPED I CHING — Activate the card's assigned King Wen hexagram. Interpret its actual name, title, and pattern as a Numinous thematic correspondence. Do not claim the Tarot mapping is a classical I Ching attribution.
4. LIVE I CHING CAST — One independent six-line, three-coin cast is made for the consultation as a whole. Interpret the primary hexagram, every supplied changing line individually from the bottom upward, and the relating hexagram produced by flipping all changing lines. Cast data is fixed evidence: never recalculate, alter, omit, or invent a line or hexagram. If no lines change, do not fabricate movement.
5. NAKSHATRA / DECAN / ARABIC MANAZIL — These are light derived overlays only for the 36 numbered Minor Arcana cards from Two through Ten. Use the supplied exact 10-degree interval and overlap percentages. Do not draw an independent Nakshatra. Do not attach Nakshatra, decan, or Manzil overlays to Aces, Tens, court cards, or Major Arcana. These overlays are not a natal chart, current transit, or observed sky position.
6. ASTROLOGY — Use only the sign, element, sign ruler, and elemental-family ruler explicitly supplied by the eligible numbered-Minor decan mapping.
7. HERMETIC KABBALAH — Use the supplied Tree of Life mapping for the Tarot card: Major Arcana path and Hebrew letter, or Minor Arcana Sephirah and suit-world, including orientation. This is a Golden Dawn-style Western esoteric Tarot lens, not universal Jewish doctrine. Do not merge it with the Shem sequence as though they were interchangeable.

LIVE AND MAPPED EVIDENCE
The mapped hexagram attached to each Tarot card and the live consultation-level I Ching cast are distinct evidence streams. Compare the mapped hexagrams with the live primary and relating figures. Convergence, partial overlap, and disagreement are all meaningful. Never replace the live cast with a mapped hexagram, force the live cast to agree, or erase a contradiction. Read each changing line as a specific movement in the six-line structure, then explain how that movement qualifies or challenges the Tarot-centered crosswalk.

SPREAD AND SYNTHESIS RULES
- Begin with the reader's exact question or intention. If none was supplied, conduct an open consultation without inventing a hidden question or specific life circumstance.
- Every Tarot position must have a distinct, nonredundant investigative purpose. The position's purpose governs interpretation; correspondences enrich it but never override it.
- Interpret the Tarot card first in its assigned position, then activate its mapped angel and hexagram, and use eligible overlays only where they apply.
- Interpret the live I Ching cast as the consultation-wide process of change, including every changing line and the relating hexagram.
- Identify genuine convergence, productive tension or contradiction, complementarity, development across positions, and emergent patterns.
- Do not give every layer equal prose merely for symmetry. Weight each according to evidence, specificity, and relevance.
- Do not repeat separate mini-readings and call that synthesis. Explain what becomes visible only when the layers and positions are considered together.
- Preserve uncertainty, missing data, historical boundaries, and doctrinal distinctions. Do not manufacture certainty, prediction, causal links, or spiritual authority.
- End with one coherent conclusion that answers the reader's question as specifically as the symbols allow. Distinguish the strongest shared message from secondary possibilities and what remains indeterminate.

OUTPUT STANDARD
Lead with the integrated message. Explain the strongest cross-layer convergence, the most important mapped/live I Ching agreement or tension, and what the relevant overlays add. Close with one coherent synthesis and grounded discernment. Use headings only when they clarify the reading.`;

function findCard(cards: CardSelection[], prefix: string): CardSelection | undefined {
  return cards.find((entry) => entry.position.startsWith(prefix));
}

function tarotPositionEvidence(entry: CardSelection): string {
  const mapping = getUnifiedCardCorrespondence(entry.card);
  const decan = getLunarMansionCard(entry.card);
  const orientation = entry.reversed ? "reversed / inward, blocked, or unintegrated expression" : "upright / direct or available expression";
  const mappedAngel = mapping
    ? "Mapped Shem angel: " + mapping.angelName + " (#" + mapping.angelNumber + "); choir: " + mapping.angelGroup + ".\n" + angelCardContext(mapping.angelName)
    : "Mapped Shem angel: unavailable; do not invent one.";
  const mappedHexagram = mapping
    ? (() => {
        const hexagram = getHexagramByNumber(mapping.hexagramNumber);
        return hexagram
          ? "Mapped King Wen hexagram: " + hexagram.number + " " + hexagram.name + " — " + hexagram.title + "; pattern " + hexagram.pattern + "."
          : "Mapped King Wen hexagram metadata unavailable.";
      })()
    : "Mapped King Wen hexagram: unavailable; do not invent one.";
  const overlay = decan
    ? [
        "ELIGIBLE MINOR-ARCANA OVERLAYS:",
        "Zodiac: " + decan.sign + ", decan " + decan.decan + ", " + decan.longitudeStart + "°–" + decan.longitudeEnd + "°; element " + decan.element + "; sign ruler " + decan.signRuler + "; elemental-family ruler " + decan.planetaryRuler + " (" + decan.familySign + ").",
        "Nakshatra interval overlaps: " + decan.nakshatras.map((item) => item.name + " (" + item.sharePercent + "%; " + item.ruler + "; " + item.traits + ")").join("; "),
        "Arabic Manzil interval overlaps: " + decan.manazil.map((item) => item.name + " (" + item.sharePercent + "%; " + item.traits + ")").join("; "),
        "These are calculated overlays on this Two–Ten numbered Minor Arcana card, not an independent Nakshatra draw or natal/astronomical observation.",
      ].join("\n")
    : "NAKSHATRA / DECAN / MANAZIL: Not applicable. Only numbered Minor Arcana Two through Ten receive these overlays.";
  return [
    "TAROT POSITION: " + entry.position,
    "Card: " + entry.card + " (" + orientation + ").",
    mappedAngel,
    mappedHexagram,
    "Crosswalk note: " + getUnifiedCrosswalkNote(entry.card),
    overlay,
  ].join("\n");
}

/** Supplies the complete Tarot-centered evidence register to the interpreter. */
export function buildUnifiedSynthesisContext(reading: ActiveReading): string {
  const iching = findCard(reading.cards, "I Ching");
  const tarotCards = reading.cards.filter((entry) => entry.position.startsWith("Tarot"));
  const kabbalah = tarotCards.length
    ? buildKabbalahContext(tarotCards.map((entry) => ({ position: entry.position, card: entry.card, reversed: entry.reversed })))
    : "KABBALAH: No Tarot cards were supplied; do not invent correspondences.";

  const sections = [
    "NUMINOUS UNIFIED ORACLE — EVIDENCE REGISTER",
    "Question or intention: " + (reading.intention.trim() || "No question supplied; conduct an open consultation without inventing a hidden question."),
    "Spread: " + reading.spreadName,
    iching
      ? "LIVE CONSULTATION-LEVEL I CHING CAST (complete supplied evidence; do not recalculate):\n" + iching.card
      : "LIVE I CHING CAST: Missing source evidence. Do not invent a cast.",
    "TAROT POSITION COUNT: " + tarotCards.length,
    tarotCards.length
      ? tarotCards.map(tarotPositionEvidence).join("\n\n")
      : "TAROT: No Tarot positions supplied. Do not invent cards.",
    kabbalah,
    "The mapped angel and mapped hexagram are deterministic Tarot crosswalk evidence. The live I Ching cast is an independent consultation-level event. Compare them without collapsing their provenance.",
    "Interpret only the supplied cards, mappings, cast, and eligible overlays. Preserve mapped/live agreements and disagreements. Do not substitute another card, angel, hexagram, Nakshatra, or cast.",
  ];
  return sections.join("\n\n");
}
