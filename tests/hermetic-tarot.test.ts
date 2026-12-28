import { describe, expect, it } from "vitest";
import { buildTarotHexagramGroups, castTarotIChingLine, getHermeticShemPair, getHermeticTarotDisplayName } from "../lib/hermetic-tarot";
import { LUNAR_MANSION_DECK } from "../shared/lunar-mansion";
import type { CardSelection } from "../shared/reading";

describe("Hermetic Tarot foundation", () => {
  it("maps all 72 Shem angels exactly once across the 36 decanic Minor Arcana", () => {
    const pairs = LUNAR_MANSION_DECK.map((card) => getHermeticShemPair(card));
    expect(pairs.every(Boolean)).toBe(true);
    expect(pairs).toHaveLength(36);
    const numbers = pairs.flatMap((pair) => pair!.angels.map((angel) => angel.number));
    expect(new Set(numbers).size).toBe(72);
    expect(numbers.sort((a, b) => a - b)).toEqual(Array.from({ length: 72 }, (_, index) => index + 1));
  });

  it("uses the four traditional line states without exposing numeric cast values", () => {
    const changingYang = castTarotIChingLine(() => 0);
    const changingYin = castTarotIChingLine(() => 0.999);
    const stableYang = castTarotIChingLine((() => {
      const values = [0, 0.999, 0.999];
      return () => values.shift()!;
    })());
    const stableYin = castTarotIChingLine((() => {
      const values = [0, 0, 0.999];
      return () => values.shift()!;
    })());

    expect(changingYang.state).toBe("changing-yang");
    expect(changingYin.state).toBe("changing-yin");
    expect(stableYang.state).toBe("stable-yang");
    expect(stableYin.state).toBe("stable-yin");
    for (const line of [changingYang, changingYin, stableYang, stableYin]) {
      expect("value" in line).toBe(false);
    }
  });

  it("uses Hermetic deck titles without changing stored card identifiers", () => {
    expect(getHermeticTarotDisplayName("The Fool")).toBe("The Foolish Man");
    expect(getHermeticTarotDisplayName("The World")).toBe("The Universe");
    expect(getHermeticTarotDisplayName("Page of Wands")).toBe("Princess of Wands");
    expect(getHermeticTarotDisplayName("Two of Wands")).toBe("Two of Wands");
  });

  it("gives yin and yang exactly equal probability under the three-die parity method", () => {
    const outcomes = Array.from({ length: 8 }, (_, mask) => {
      let bit = 0;
      return castTarotIChingLine(() => ((mask >> bit++) & 1) === 1 ? 0 : 0.999);
    });
    expect(outcomes.filter((line) => !line.yang)).toHaveLength(4);
    expect(outcomes.filter((line) => line.yang)).toHaveLength(4);
    expect(outcomes.filter((line) => line.changing)).toHaveLength(2);
  });

  it("assembles six Tarot lines into one hexagram and twelve into two", () => {
    const cards: CardSelection[] = Array.from({ length: 12 }, (_, index) => ({
      position: "Position " + (index + 1),
      card: "The Fool",
      reversed: false,
      ichingLine: {
        state: "stable-yang",
        yang: true,
        changing: false,
        group: Math.floor(index / 6) + 1,
        position: (index % 6) + 1,
      },
    }));
    const groups = buildTarotHexagramGroups(cards);
    expect(groups).toHaveLength(2);
    expect(groups[0].complete).toBe(true);
    expect(groups[0].primary?.number).toBe(1);
    expect(groups[1].primary?.number).toBe(1);
  });

  it("keeps fewer than six Tarot lines explicitly partial", () => {
    const cards: CardSelection[] = Array.from({ length: 3 }, (_, index) => ({
      position: "Position " + (index + 1),
      card: "The Fool",
      reversed: false,
      ichingLine: {
        state: "stable-yang",
        yang: true,
        changing: false,
        group: 1,
        position: index + 1,
      },
    }));
    const [group] = buildTarotHexagramGroups(cards);
    expect(group.complete).toBe(false);
    expect(group.primary).toBeNull();
    expect(group.pattern).toBe("111");
  });
});
