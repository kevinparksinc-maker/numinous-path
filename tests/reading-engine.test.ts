import { describe, expect, it, vi } from "vitest";

import { createPastPresentFutureSpread, createReading } from "../lib/reading-engine";

describe("reading engine", () => {
  it("keeps the tarot interpretation focused on meaning rather than artwork", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.1);
    const reading = createReading("tarot", "A choice I am weighing");

    expect(reading.method).toBe("tarot");
    expect(reading.symbol).toBe("Two of Wands");
    expect(reading.reflection).not.toMatch(/stone wall|globe|white horse|red banner|angel|garden|vines/i);
    expect(reading.reflection).toContain("It is not contempt");
    expect(reading.reflection).not.toMatch(/stay present|sit with this|be with what is/i);
  });

  it("adds a discernment guardrail for irreversible-choice wording", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.2);
    const reading = createReading("iching", "Should I make a large investment?");

    expect(reading.method).toBe("iching");
    expect(reading.discernment).toBe(true);
    expect(reading.reflection).toContain("Count its cost");
    expect(reading.reflection).not.toMatch(/Primary Hexagram|Outcome Hexagram|Changing lines:|Line [1-6]:|Old yin|Old yang|Young yin|Young yang/);
  });

  it("keeps a quick Angelic reading free of angel numbers, choir labels, and catalog metadata", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    const reading = createReading("angelic", "What should I understand now?");

    expect(reading.method).toBe("angelic");
    expect(reading.symbol).toBe("Vehuiah");
    expect(reading.reflection).toContain("The angel Vehuiah");
    expect(reading.reflection).not.toMatch(/angel card|Shem HaMephorash|choir|group [1-9]|angel #|catalog|metadata|reference/i);
  });

  it("keeps a past-present-future spread focused on the human meaning and full arc", () => {
    const spread = createPastPresentFutureSpread();
    const [past, present, future] = spread.positions;

    expect(past.reflection).toContain("wider future");
    expect(present.reflection).toContain("truth of the matter");
    expect(future.reflection).toContain("consequential choice");
    expect([past.reflection, present.reflection, future.reflection].join(" ")).not.toMatch(/stone wall|full sun|angel’s wings|red banner|fruiting tree/i);
    expect(spread.together).toContain("beyond the wall");
    expect(spread.together).toContain("gift or the cost");
  });
});
