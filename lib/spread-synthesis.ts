import type { ActiveReading } from "../shared/reading";
import { findAngelCard } from "../shared/angelic-wisdom";

type MinorArcanaParts = { rank: string; suit: string };
const MINOR_ARCANA = /^(Ace|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten|Page|Knight|Queen|King) of (Wands|Cups|Swords|Pentacles)$/;

function parseMinorArcana(card: string): MinorArcanaParts | null {
  const match = MINOR_ARCANA.exec(card);
  return match ? { rank: match[1], suit: match[2] } : null;
}

/** A factual evidence ledger for the model. It observes patterns but assigns no meanings. */
export function buildSpreadSynthesisContext(reading: ActiveReading): string {
  const cards = reading.cards;
  const lines = [
    "Spread evidence (computed from the cards actually drawn):",
    "- Card count: " + cards.length,
    "- Positions in supplied order: " + cards.map((card) => card.position).join(" → "),
    "- Reversed cards: " + cards.filter((card) => card.reversed).length + " of " + cards.length,
  ];

  if (reading.method === "unified") {
    lines.push("- This is a Tarot-centered Unified Oracle reading. Tarot is the 78-card backbone; every Tarot position activates its deterministic Numinous Shem angel and King Wen hexagram crosswalk.");
    lines.push("- One independent live six-line I Ching cast belongs to the consultation as a whole. Interpret every changing line and the relating hexagram, then compare this live evidence with the mapped hexagrams without forcing agreement.");
    lines.push("- Nakshatra, decan, astrology, and Arabic Manzil overlays apply to numbered Minor Arcana Two through Ten. Kabbalah supplies each Tarot card’s Tree-of-Life correspondence. These are integrated correspondences, not additional independent draws.");
    lines.push("- Do not treat shared keywords as proof of a traditional correspondence. Preserve differences and identify the crosswalk as Numinous interpretive mapping.");
    return lines.join("\n");
  }

  if (reading.method === "iching") {
    lines.push("- This is an I Ching reading; do not apply Tarot suit or Major Arcana statistics.");
    return lines.join("\n");
  }

  if (reading.method === "angelic") {
    const angelEntries = cards.map((entry) => ({ entry, angel: findAngelCard(entry.card) }));
    lines.push("- This is Angelic Wisdom; do not apply Tarot suit, rank, or Major Arcana statistics.");
    lines.push("- Numbered Shem angels present: " + angelEntries.filter((item) => item.angel && "number" in item.angel).map((item) => item.angel!.name).join(", "));
    lines.push("- Supplementary archangel cards present: " + angelEntries.filter((item) => item.angel && !("number" in item.angel)).map((item) => item.angel!.name).join(", "));
    lines.push("- Traditional choir groups represented: " + [...new Set(angelEntries.flatMap((item) => item.angel && "group" in item.angel ? [item.angel.group] : []))].join(", "));
    lines.push("- Treat these as structural observations, not predetermined meanings. Interpret each angel's identity in its actual position and question.");
    return lines.join("\n");
  }

  const parsed = cards.map((card) => ({ card, arcana: parseMinorArcana(card.card) }));
  const suitCounts = new Map<string, number>();
  const rankCounts = new Map<string, number>();
  for (const entry of parsed) {
    if (!entry.arcana) continue;
    suitCounts.set(entry.arcana.suit, (suitCounts.get(entry.arcana.suit) ?? 0) + 1);
    rankCounts.set(entry.arcana.rank, (rankCounts.get(entry.arcana.rank) ?? 0) + 1);
  }

  const majorCards = parsed.filter((entry) => !entry.arcana).map((entry) => entry.card.card);
  lines.push("- Major Arcana cards: " + (majorCards.length ? majorCards.join(", ") : "none"));

  const repeatedSuits = [...suitCounts.entries()]
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1]);
  lines.push(repeatedSuits.length
    ? "- Repeated suits: " + repeatedSuits.map(([suit, count]) => suit + " (" + count + ")").join(", ")
    : "- No suit repeats in this spread.");

  const repeatedRanks = [...rankCounts.entries()].filter(([, count]) => count >= 2);
  if (repeatedRanks.length) {
    lines.push("- Repeated ranks: " + repeatedRanks.map(([rank, count]) => rank + " (" + count + ")").join(", "));
  }

  const suitEntries = [...suitCounts.entries()];
  const maxSuitCount = Math.max(0, ...suitEntries.map(([, count]) => count));
  const leadingSuits = suitEntries.filter(([, count]) => count === maxSuitCount);
  if (maxSuitCount >= 2 && leadingSuits.length === 1) {
    lines.push("- Most represented suit: " + leadingSuits[0][0] + " (" + maxSuitCount + " cards)");
  } else if (maxSuitCount >= 2 && leadingSuits.length > 1) {
    lines.push("- Suit pattern is tied: " + leadingSuits.map(([suit]) => suit).join(" and ") + " (" + maxSuitCount + " cards each)");
  }

  lines.push("- Treat these as observations, not conclusions. Explain only patterns that genuinely help answer the user's question.");
  return lines.join("\n");
}
