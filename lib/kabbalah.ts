/**
 * Hermetic Qabalah correspondence layer for Numinous.
 *
 * This uses the Golden Dawn-style Tarot/Tree of Life attribution commonly
 * used in Western esoteric Tarot. It is one interpretive lineage, not a
 * claim that every Jewish Kabbalistic tradition uses these Tarot mappings.
 */

export type KabbalahCard = {
  card: string;
  layer: "path" | "sephirah";
  connection: string;
  hebrewLetter?: string;
  sephirah?: string;
  world?: string;
  note: string;
};

const majorPaths: Record<string, { letter: string; path: string; note: string }> = {
  "The Fool": { letter: "Aleph", path: "Keter ↔ Chokmah", note: "beginnings, breath, and unformed possibility" },
  "The Magician": { letter: "Beth", path: "Keter ↔ Binah", note: "focused will becoming a workable form" },
  "The High Priestess": { letter: "Gimel", path: "Keter ↔ Tiphareth", note: "inner knowing and the passage between hidden source and conscious center" },
  "The Empress": { letter: "Daleth", path: "Chokmah ↔ Binah", note: "fertility, union, and creative formation" },
  "The Emperor": { letter: "Heh", path: "Chokmah ↔ Tiphareth", note: "structure, authority, and ordered expression" },
  "The Hierophant": { letter: "Vav", path: "Chokmah ↔ Chesed", note: "teaching, tradition, and transmission" },
  "The Lovers": { letter: "Zayin", path: "Binah ↔ Tiphareth", note: "discernment, relationship, and meaningful choice" },
  "The Chariot": { letter: "Cheth", path: "Binah ↔ Geburah", note: "containment, direction, and disciplined movement" },
  "Strength": { letter: "Teth", path: "Chesed ↔ Geburah", note: "integrating mercy with strength and restraint" },
  "The Hermit": { letter: "Yod", path: "Chesed ↔ Tiphareth", note: "wisdom gathered through inward attention" },
  "Wheel of Fortune": { letter: "Kaph", path: "Chesed ↔ Netzach", note: "change, cycles, and the movement of expansion" },
  "Justice": { letter: "Lamed", path: "Geburah ↔ Tiphareth", note: "balance, consequence, and right proportion" },
  "The Hanged Man": { letter: "Mem", path: "Geburah ↔ Hod", note: "surrender, reversal of perspective, and reorientation" },
  "Death": { letter: "Nun", path: "Tiphareth ↔ Netzach", note: "transition, transformation, and the ending of an old form" },
  "Temperance": { letter: "Samekh", path: "Tiphareth ↔ Yesod", note: "integration, healing, and the joining of opposites" },
  "The Devil": { letter: "Ayin", path: "Tiphareth ↔ Hod", note: "attachment, fixation, and the examination of desire" },
  "The Tower": { letter: "Peh", path: "Netzach ↔ Hod", note: "disruption that exposes an unstable structure" },
  "The Star": { letter: "Tzaddi", path: "Netzach ↔ Yesod", note: "renewal, trust, and the restoration of direction" },
  "The Moon": { letter: "Qoph", path: "Netzach ↔ Malkuth", note: "uncertainty, instinct, and the threshold between inner and outer life" },
  "The Sun": { letter: "Resh", path: "Hod ↔ Yesod", note: "illumination, vitality, and coherent understanding" },
  "Judgement": { letter: "Shin", path: "Hod ↔ Malkuth", note: "awakening, reckoning, and the call to embody what is known" },
  "The World": { letter: "Tav", path: "Yesod ↔ Malkuth", note: "completion, integration, and realization in the material world" },
};

const sephirothByNumber: Record<string, string> = {
  Ace: "Keter",
  Two: "Chokmah",
  Three: "Binah",
  Four: "Chesed",
  Five: "Geburah",
  Six: "Tiphareth",
  Seven: "Netzach",
  Eight: "Hod",
  Nine: "Yesod",
  Ten: "Malkuth",
};

const worldsBySuit: Record<string, string> = {
  Wands: "Atziluth (Emanation)",
  Cups: "Briah (Creation)",
  Swords: "Yetzirah (Formation)",
  Pentacles: "Assiah (Action)",
};

const sephirothMeaning: Record<string, string> = {
  Keter: "origin and pure potential",
  Chokmah: "dynamic wisdom and impulse",
  Binah: "understanding, limits, and form",
  Chesed: "mercy, generosity, and expansion",
  Geburah: "discernment, boundaries, and necessary correction",
  Tiphareth: "integration, balance, and the heart of the matter",
  Netzach: "desire, feeling, and persistence",
  Hod: "thought, language, and analysis",
  Yesod: "foundation, pattern, and the unseen roots",
  Malkuth: "embodiment, practical reality, and consequence",
};

export function getKabbalahCard(card: string): KabbalahCard | null {
  const major = majorPaths[card];
  if (major) {
    return {
      card,
      layer: "path",
      connection: major.path,
      hebrewLetter: major.letter,
      note: major.note,
    };
  }

  const minor = /^(Ace|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten) of (Wands|Cups|Swords|Pentacles)$/.exec(card);
  if (minor) {
    const sephirah = sephirothByNumber[minor[1]];
    return {
      card,
      layer: "sephirah",
      connection: sephirah,
      sephirah,
      world: worldsBySuit[minor[2]],
      note: sephirothMeaning[sephirah],
    };
  }

  const court = /^(Page|Knight|Queen|King) of (Wands|Cups|Swords|Pentacles)$/.exec(card);
  if (court) {
    const courtRole: Record<string, string> = {
      Page: "Earth / receiving and embodiment",
      Knight: "Air / movement and expression",
      Queen: "Water / inward development and receptivity",
      King: "Fire / outward authority and direction",
    };
    return {
      card,
      layer: "sephirah",
      connection: courtRole[court[1]],
      world: worldsBySuit[court[2]],
      note: "court-card elemental mode interpreted within its suit's world",
    };
  }

  return null;
}

export function buildKabbalahContext(cards: Array<{ position: string; card: string; reversed: boolean }>): string {
  const mapped = cards.map((entry) => ({
    ...entry,
    correspondence: getKabbalahCard(entry.card),
  })).filter((entry) => entry.correspondence);

  if (!mapped.length) return "KABBALAH LAYER: No Tarot correspondence applies to this cast.";

  const lines = [
    "KABBALAH LAYER — HERMETIC TREE OF LIFE CORRESPONDENCES",
    "Use this as a secondary structural lens, not as a replacement for the question, spread positions, or Tarot meanings.",
    "The three pillars are severity (Binah, Geburah, Hod), balance (Keter, Tiphareth, Yesod), and mercy (Chokmah, Chesed, Netzach); Malkuth is the embodied world.",
    "The four suit-worlds distinguish impulse, creative formation, mental formation, and material action. The ten numbered ranks correspond from Keter through Malkuth.",
    "The 22 Major Arcana paths connect Sephiroth. These are Golden Dawn-style Hermetic Tarot correspondences; traditions differ, so do not present them as universal Jewish doctrine.",
    ...mapped.map((entry) => {
      const c = entry.correspondence!;
      const orientation = entry.reversed ? "reversed / inwardly blocked or unintegrated" : "upright / expressed or available";
      return "- " + entry.position + ": " + entry.card + " (" + orientation + ") → " +
        (c.layer === "path" ? "Path " + c.hebrewLetter + ", " + c.connection : c.connection + (c.world ? ", " + c.world : "")) +
        "; interpretive field: " + c.note + ".";
    }),
    "Synthesize repeated Sephiroth, paths, pillars, worlds, and transitions across positions. Explain what their pattern adds to this specific question; do not recite the correspondence list to the reader or force every mapping into the answer.",
    "Treat this layer as symbolic interpretation, not factual prediction or proof of supernatural causation.",
  ];
  return lines.join("\n");
}
