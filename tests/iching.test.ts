import { afterEach, describe, expect, it, vi } from "vitest";
import { castIChingReading } from "../lib/iching";
import { createReading } from "../lib/reading-engine";

afterEach(() => vi.restoreAllMocks());

describe("I Ching changing-line casting", () => {
  it("casts six lines from the bottom upward and flips every changing line", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    const reading = castIChingReading();

    expect(reading.lines).toHaveLength(6);
    expect(reading.lines.map((line) => line.position)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(reading.lines.every((line) => line.value === 6 && line.changing)).toBe(true);
    expect(reading.primary.number).toBe(2);
    expect(reading.outcome.number).toBe(1);
    expect(reading.changingPositions).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("keeps the primary figure when all six lines are stable", () => {
    const random = vi.spyOn(Math, "random");
    for (let i = 0; i < 18; i += 1) random.mockReturnValueOnce(i % 3 === 2 ? 0.1 : 0.9);
    const reading = castIChingReading();
    expect(reading.lines.every((line) => line.value === 8 && !line.changing)).toBe(true);
    expect(reading.changingPositions).toEqual([]);
    expect(reading.primary.number).toBe(2);
    expect(reading.outcome.number).toBe(2);
  });

  it("casts Hexagram 12 into Hexagram 38 when lines 1, 2, and 5 change", () => {
    const random = vi.spyOn(Math, "random");
    const tosses = [
      0.1,0.1,0.1, 0.1,0.1,0.1, // line 1: 6, changing yin
      0.1,0.1,0.1, // line 2: 6, changing yin
      0.9,0.9,0.1, // line 3: 8, stable yin
      0.9,0.1,0.1, // line 4: 7, stable yang
      0.9,0.9,0.9, // line 5: 9, changing yang
      0.9,0.1,0.1, // line 6: 7, stable yang
    ];
    tosses.forEach((value) => random.mockReturnValueOnce(value));
    const reading = castIChingReading();
    expect(reading.primary.number).toBe(12);
    expect(reading.changingPositions).toEqual([1, 2, 5]);
    expect(reading.outcome.number).toBe(38);
  });

  it("keeps the cast details internal and delivers a unified I Ching address", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    const reading = createReading("iching", "What is changing?");

    expect(reading.symbol).toContain("Hexagram 2");
    expect(reading.symbol).toContain("Changing lines: 1, 2, 3, 4, 5, 6");
    expect(reading.symbol).toContain("Outcome: 1");
    expect(reading.reflection).toContain("The central condition is");
    expect(reading.reflection).toContain("moving toward a different condition");
    expect(reading.reflection).not.toMatch(/Primary Hexagram|Outcome Hexagram|Line [1-6]:|Old yin|Old yang|Young yin|Young yang|Changing lines:/);
  });
});
