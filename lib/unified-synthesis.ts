import type { ActiveReading, CardSelection } from "../shared/reading";
import { buildKabbalahContext } from "./kabbalah";
import { buildHermeticTarotContext } from "./hermetic-tarot";

/**
 * Unified Oracle now uses Hermetic Tarot as its symbolic backbone. The
 * decanic Minor Arcana carry their two day/night Shem angels; every Tarot
 * position receives one independent dice-generated I Ching line.
 */
export const UNIFIED_SYNTHESIS_INSTRUCTION = `UNIFIED ORACLE — HERMETIC TAROT FOUNDATION

This addendum extends Numinous Path's authoritative NUMINOUS_READING_INSTRUCTION. Its fourteen internal reasoning functions remain in force; the master interpretation framework must not be replaced, shortened, or turned into output headings.

HERMETIC TAROT AS THE FOUNDATION
Use the 78-card Hermetic Tarot structure and its Golden Dawn-derived astrological, elemental, planetary, and Hermetic Qabalah correspondences as the primary Tarot framework. Preserve each card's specific identity and exact spread position. The deck's historical correspondences are a foundation, not a reason to force a meaning unsupported by the card or question. Treat Golden Dawn Hermetic Qabalah as a Western esoteric Tarot lineage, not as universal Jewish doctrine.

THE 72 SHEM ANGELS
The 36 numbered Minor Arcana cards from Two through Ten correspond to the 36 zodiacal decans. Each ten-degree decan contains two five-degree Shem HaMephorash divisions, giving two associated angels per decanic card. Use the supplied day/night angel pair for each eligible card. Do not replace the pair with an arbitrary single angel. Do not force these decanic pairs onto Major Arcana, Aces, or court cards when the supplied Hermetic correspondence does not assign them. Preserve the canonical 72-name register and its source-dependent transliterations.

THE I CHING LINE ENGINE
Every Tarot card receives one independent dice-generated I Ching line for that particular reading. The four states are stable yang, stable yin, changing yang, and changing yin. The numerical casting values are internal mechanics only; do not display or recite them. Display and interpret the actual thin yin/yang glyph, with a subtle changing marker.

Six Tarot cards form one complete six-line hexagram. Twelve cards form two separate hexagrams. Assemble each group in spread order from the bottom line upward. Interpret changing lines individually and derive the relating hexagram by changing only those lines. A group with fewer than six cards is partial and must never be mislabeled as a complete hexagram. Do not force every spread to contain six or twelve cards; describe the available structure honestly. The same Tarot card can receive a different line in another consultation.

The Tarot card and its position remain primary. The generated line contributes a separate I Ching perspective; the completed hexagram contributes a situational pattern of change. Do not permanently assign a hexagram to an individual Tarot card, and do not use the former one-card-to-one-hexagram crosswalk as the active I Ching mechanism.

KABBALAH AND OTHER ELIGIBLE OVERLAYS
Use the supplied Hermetic Tree of Life correspondence for each Tarot card as a secondary structural lens. Preserve the existing Nakshatra, decan, astrology, and Arabic Manzil overlays for eligible numbered Minor Arcana Two through Ten. These overlays deepen the Hermetic card's interpretation without overriding its position or the card's own established correspondences. Do not add chakras.

SYNTHESIS
Interpret each card through its exact position, Hermetic identity, applicable angel pair, generated I Ching line, Kabbalah, and eligible astrological/Nakshatra/Manzil overlays. Analyze how cards and their lines reinforce, contradict, qualify, intensify, redirect, or resolve one another. Where six or more cards form complete hexagrams, interpret the hexagram and its changing-line outcome in relation to the cards that supplied its lines. For twelve-card readings, analyze the relationship between the two hexagrams as well as each one's internal changing-line structure. Do not invent correspondences, circumstances, private motives, or certainty.

Deliver one continuous, natural Numinous interpretation. Do not produce a technical report, list metadata, or separate the traditions into disconnected mini-readings. Explain what the complete symbolic structure says about the reader's actual question.`;

export function buildUnifiedSynthesisContext(reading: ActiveReading): string {
  const tarotCards: CardSelection[] = reading.cards.filter((entry) => entry.ichingLine || !entry.position.startsWith("I Ching"));
  const kabbalah = tarotCards.length
    ? buildKabbalahContext(tarotCards.map((entry) => ({ position: entry.position, card: entry.card, reversed: entry.reversed })))
    : "KABBALAH: No Tarot cards were supplied; do not invent correspondences.";
  return [
    "NUMINOUS UNIFIED ORACLE — HERMETIC EVIDENCE REGISTER",
    "Question or intention: " + (reading.intention.trim() || "No question supplied; conduct an open consultation without inventing a hidden question."),
    "Spread: " + reading.spreadName,
    "Tarot position count: " + tarotCards.length,
    buildHermeticTarotContext(tarotCards),
    kabbalah,
    "The Tarot cards supply the I Ching lines for this consultation. There is no separate consultation-wide cast and no fixed hexagram assigned to an individual Tarot card in this architecture.",
    "Interpret only the supplied card identities, decanic angel pairs, dice-generated line states, completed hexagrams, Kabbalah, and eligible Nakshatra/decan/Manzil overlays. Preserve agreements and disagreements without forcing convergence.",
  ].join("\n\n");
}
