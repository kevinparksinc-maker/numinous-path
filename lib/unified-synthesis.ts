import type { ActiveReading, CardSelection } from "../shared/reading";
import { angelCardContext } from "../shared/angelic-wisdom";
import { getLunarMansionCard } from "../shared/lunar-mansion";
import { buildKabbalahContext } from "./kabbalah";
import { getHexagramByNumber } from "./iching";
import { getUnifiedCardCorrespondence, getUnifiedCrosswalkNote } from "./unified-crosswalk";
import { chakraCardContext } from "./chakra-crosswalk";

/**
 * Tarot-centered synthesis: every Tarot position activates a deterministic
 * angel and hexagram crosswalk; one independent live I Ching cast describes
 * the consultation's movement. Eligible Minor Arcana receive light overlays.
 */
export const UNIFIED_SYNTHESIS_INSTRUCTION = `UNIFIED ORACLE — SYSTEM-SPECIFIC EVIDENCE ADDENDUM

This addendum extends Numinous Path's authoritative NUMINOUS_READING_INSTRUCTION, which adapts The Absolute's creator-approved Genesis Synthesis Protocol. The master interpreter's fourteen internal reasoning functions remain in force: spread architecture; symbolic operating intelligence; positional and relational intelligence; convergence and emergent meaning; archetypal and motivational intelligence; tension, compensation and adaptation; recursive patterns and latent capacities; integration of traditions; multidimensional human meaning; position-development-expression; subtle testimony; human translation; meta-synthesis; and integrity/completeness. These are internal reasoning functions, not output headings. Do not replace, shorten, or duplicate that master framework.

TAROT-CENTERED EVIDENCE MODEL
Tarot is the shared 78-card backbone. Each Tarot card in its actual spread position is the primary witness for that position. Each card activates exactly one deterministic Numinous crosswalk entry:
- One canonical Shem HaMephorash angel, with its supplied number, name, choir and paraphrased thematic notes.
- One King Wen I Ching hexagram, with its supplied number, name, title and pattern.
- A Nakshatra / decan / Arabic Manzil interval overlay only when the Tarot card is one of the 36 numbered Minor Arcana cards from Two through Ten.
- The applicable supplied astrology/decan data for those same eligible numbered Minor Arcana cards.
- The existing Hermetic Tree of Life correspondence for the Tarot card.
- One deterministic primary chakra and any explicitly assigned secondary chakra lens, with rationale.

The crosswalk covers all 72 canonical Shem angels across 78 Tarot cards, with six deliberate secondary placements, and all 64 King Wen hexagrams across 78 Tarot cards, with fourteen deliberate secondary placements. These Tarot–angel and Tarot–hexagram pairings are Numinous interpretive correspondences. They are not presented as universal historical attributions or as a replacement for each tradition's independent history. The six supplementary archangel cards in the Angel Tarot are not part of the numbered 72 and must never be counted as angels 73–78.

LIVE I CHING EVIDENCE
One independent live six-line I Ching cast belongs to the consultation as a whole, shared across the Tarot spread. The supplied cast is fixed evidence. Preserve the primary hexagram, all six line values and yin/yang states, each changing line individually, and the relating hexagram produced by the changing lines. Never recalculate, alter, omit, or invent cast data. Interpret every changing line in its actual position and explain how the set of changes connects the primary condition to the relating figure.

The mapped hexagram attached to a Tarot card and the consultation-level live cast are distinct evidence streams. Compare the mapped hexagrams activated by the Tarot cards with the live primary and relating figures. Convergence, partial overlap and disagreement are all meaningful. Never replace the live cast with a mapped hexagram, force agreement, or erase a contradiction. The live cast describes the consultation's movement; the mapped hexagrams are interpretive lenses activated by the Tarot cards.

NAKSHATRA / DECAN / MANAZIL ELIGIBILITY
Do not draw an independent random Nakshatra in Unified Oracle. Nakshatra, decan, astrology and Arabic Manzil overlays apply only to numbered Minor Arcana Two through Ten, using the supplied exact 10-degree interval and actual overlap percentages. Do not attach these overlays to Aces, Tens, court cards or Major Arcana. These are derived symbolic overlays, not natal placements, current transits, live astronomical observations or additional independent draws. Preserve partial overlaps; never force a one-to-one mapping.

CHAKRA LAYER
For every Tarot card, include its deterministic Numinous chakra correspondence: primary center, any secondary center, and the card-specific rationale. Treat chakra symbolism as an interpretive energetic lens, not a medical or psychological diagnosis and not a universal historical Tarot attribution. Do not infer an individual's actual chakra condition or claim to measure energy. Use the chakra layer only where it adds meaning to the card's actual spread position.

KABBALAH
Use the supplied Hermetic Tree of Life mapping for each Tarot card: Major Arcana path and Hebrew letter, or Minor Arcana Sephirah and suit-world, including orientation. This is a Golden Dawn-style Western esoteric Tarot lens, not universal Jewish doctrine. Keep it distinct from the Shem angel sequence and from the I Ching; use it to illuminate the actual card and spread relationship only where it contributes meaning.

SYNTHESIS AND DELIVERY
Apply the full fourteen-part Numinous master interpretation method to the actual Tarot positions and every supplied layer. The Tarot card's position and message remain primary; the angel and mapped hexagram add distinct lenses; the live I Ching cast contributes the consultation-wide movement; the mapped chakra adds an energetic-symbolic lens; eligible overlays and Kabbalah deepen the reading only where applicable. Identify real convergence, tension, contradiction, complementarity, development and emergent meaning. Preserve each tradition's symbolism and doctrinal boundaries. Do not invent correspondences, circumstances, private motives, event predictions, dates or certainty. Do not repeat mini-readings or recite technical metadata.

Deliver one continuous, natural message in the voice required by NUMINOUS_READING_INSTRUCTION: no report-style headings, bullets, numbered sections, or separate system chapters. State the direct message of every relevant Tarot position, mapped angel, mapped hexagram, changing line, relating hexagram and eligible overlay in context, then flow into the whole-spread synthesis. Say each meaningful thing once. Do not name technical correspondences merely to display them; explain what they mean together in the reader's actual question.`;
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
    "CHAKRA CORRESPONDENCE:\n" + chakraCardContext(entry.card),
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
