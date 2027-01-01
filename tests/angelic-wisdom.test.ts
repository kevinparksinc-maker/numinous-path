import { describe, expect, it } from "vitest";
import { ANGELIC_WISDOM_DECK, MCHENRY_ARCHANGELS, SHEM_72_ANGELS, angelCardContext, drawAngelCards, findAngelCard } from "../shared/angelic-wisdom";

describe("Angelic Wisdom deck", () => {
  it("keeps the 72 Shem angels distinct from the six supplementary archangels", () => {
    expect(SHEM_72_ANGELS).toHaveLength(72);
    expect(MCHENRY_ARCHANGELS).toHaveLength(6);
    expect(ANGELIC_WISDOM_DECK).toHaveLength(78);
    expect(new Set(ANGELIC_WISDOM_DECK.map((angel) => angel.name)).size).toBe(78);
    expect(SHEM_72_ANGELS[0].name).toBe("Vehuiah");
    expect(SHEM_72_ANGELS[71].name).toBe("Mumiah");
    expect(MCHENRY_ARCHANGELS.map((angel) => angel.name)).toEqual(["Michael", "Metatron", "Gabriel", "Haniel", "Samael", "Uriel"]);
  });

  it("preserves the nine traditional choir groupings in eight-angel blocks", () => {
    expect(SHEM_72_ANGELS[0].group).toBe("Seraphim");
    expect(SHEM_72_ANGELS[8].group).toBe("Cherubim");
    expect(SHEM_72_ANGELS[64].group).toBe("Angels");
    expect(new Set(SHEM_72_ANGELS.map((angel) => angel.group)).size).toBe(9);
  });

  it("draws without replacement and can use only the 72-fold core", () => {
    expect(new Set(drawAngelCards(10, false)).size).toBe(10);
    expect(drawAngelCards(72, false)).toHaveLength(72);
    expect(drawAngelCards(78, true)).toHaveLength(78);
  });

  it("recognizes Shem angels and supplementary archangels separately", () => {
    expect(findAngelCard("Vehuiah")?.tradition).toBe("shem");
    expect(findAngelCard("Mikael")?.tradition).toBe("shem");
    expect(findAngelCard("Michael")?.tradition).toBe("supplementary-archangel");
    expect(findAngelCard("Metatron")?.tradition).toBe("supplementary-archangel");
    expect(angelCardContext("Michael")).toContain("outside the numbered 72");
  });
});
