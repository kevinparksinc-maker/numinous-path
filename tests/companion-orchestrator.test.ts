import { beforeEach, describe, expect, it, vi } from "vitest";

const { invokeMock } = vi.hoisted(() => ({ invokeMock: vi.fn() }));
vi.mock("../server/_core/llm", () => ({ invokeLLM: invokeMock }));

import { runStagedCompanionReply } from "../server/companion-orchestrator";
import type { ActiveReading } from "../shared/reading";

const reading: ActiveReading = {
  id: "staged-test",
  createdAt: "2026-12-28T00:00:00.000Z",
  method: "unified",
  spreadName: "Unified Oracle test",
  spreadDescription: "A five-position reading of the central pattern and its influences.",
  intention: "What is shaping this situation?",
  cards: [
    { position: "Tarot · Pattern", card: "The Empress", reversed: false, ichingLine: { state: "stable-yang", yang: true, changing: false, group: 1, position: 1 } },
    { position: "Tarot · Protection", card: "Queen of Wands", reversed: false, ichingLine: { state: "stable-yin", yang: false, changing: false, group: 1, position: 2 } },
    { position: "Tarot · Influence", card: "Four of Swords", reversed: true, ichingLine: { state: "changing-yang", yang: true, changing: true, group: 1, position: 3 } },
    { position: "Tarot · Direction", card: "Three of Wands", reversed: false, ichingLine: { state: "changing-yin", yang: false, changing: true, group: 1, position: 4 } },
  ],
  initialReading: "Saved source reading.",
};

describe("staged Companion orchestration", () => {
  beforeEach(() => {
    invokeMock.mockReset();
    invokeMock.mockImplementation(async () => ({
      choices: [{ message: { content: "Stage evidence: preserve the exact position message." } }],
    }));
  });

  it("splits positions into bounded batches and performs one final synthesis", async () => {
    const result = await runStagedCompanionReply(reading, [
      { role: "user", content: "Interpret the complete saved reading." },
    ]);

    expect(result.stages).toBe(3);
    expect(invokeMock).toHaveBeenCalledTimes(3);
    const payloads = invokeMock.mock.calls.map((call) => call[0]);
    expect(payloads[0].messages[0].content).toContain("Tarot · Pattern");
    expect(payloads[0].messages[0].content).toContain("Tarot · Influence");
    expect(payloads[0].messages[0].content).not.toContain("Tarot · Direction");
    expect(payloads[1].messages[0].content).toContain("Tarot · Direction");
    expect(payloads[0].messages[0].content).toContain("I Ching line: stable-yang");
    expect(payloads[1].messages[0].content).toContain("I Ching line: changing-yin");
    expect(payloads[2].messages[0].content).toContain("FINAL SYNTHESIS");
    expect(payloads[2].messages[0].content).toContain("POSITIONAL INTELLIGENCE");
    expect(payloads[2].messages[0].content).toContain("WHOLE-SPREAD RELATIONSHIP ANALYSIS");
    expect(payloads[2].messages[0].content).toContain("COMPLETE TAROT-GENERATED I CHING LINE REGISTER");
    expect(payloads[2].messages[0].content).toContain("Group 1 (partial)");
    expect(payloads[2].messages[0].content).toContain("Tarot · Direction");
    expect(payloads[2].messages[0].content).toContain("reinforce, contradict, qualify");
    expect(payloads[2].messages[1].content).toContain("POSITION EVIDENCE 1");
    expect(payloads[2].messages[1].content).toContain("POSITION EVIDENCE 2");
    expect(result.message).toContain("Stage evidence");
  });

  it("subdivides a batch when the provider rejects its input size", async () => {
    invokeMock
      .mockRejectedValueOnce(new Error("GROQ_INPUT_TOO_LARGE: status=413 code=rate_limit_exceeded"))
      .mockImplementation(async () => ({
        choices: [{ message: { content: "Smaller batch evidence." } }],
      }));

    const result = await runStagedCompanionReply({
      ...reading,
      cards: reading.cards.slice(0, 3),
    }, [{ role: "user", content: "Interpret." }]);

    // One failed 2-card request, two 1-card retries, and final synthesis.
    expect(invokeMock).toHaveBeenCalledTimes(4);
    expect(result.stages).toBe(4);
    expect(result.message).toBe("Smaller batch evidence.");
  });

  it("keeps follow-up context in the final answer request", async () => {
    await runStagedCompanionReply(reading, [
      { role: "assistant", content: "The previous interpretation." },
      { role: "user", content: "Explain the Hermetic day/night Shem angels in the protection position." },
    ]);

    const finalPayload = invokeMock.mock.calls.at(-1)?.[0];
    expect(finalPayload.messages[1].content).toContain("Explain the Hermetic day/night Shem angels");
    expect(finalPayload.maxTokens).toBe(1800);
  });
  it("distills long conversation turns in bounded chunks instead of dropping their beginning", async () => {
    const longTurn = "A detailed reader message. ".repeat(600);
    const result = await runStagedCompanionReply(reading, [
      { role: "user", content: longTurn },
    ]);

    expect(invokeMock).toHaveBeenCalled();
    expect(invokeMock.mock.calls[0][0].messages[1].content.length).toBeLessThanOrEqual(5500);
    expect(invokeMock.mock.calls[0][0].messages[0].content).toContain("Preserve the reader's exact question wording");
    expect(result.stages).toBeGreaterThan(3);
  });

  it("compacts staged evidence and retries when only final synthesis is oversized", async () => {
    invokeMock
      .mockResolvedValueOnce({ choices: [{ message: { content: "Detailed position evidence." } }] })
      .mockRejectedValueOnce(new Error("GROQ_INPUT_TOO_LARGE: status=413 code=rate_limit_exceeded"))
      .mockResolvedValueOnce({ choices: [{ message: { content: "Compact position evidence." } }] })
      .mockResolvedValueOnce({ choices: [{ message: { content: "Final integrated reading." } }] });

    const result = await runStagedCompanionReply({
      ...reading,
      cards: reading.cards.slice(0, 2),
    }, [{ role: "user", content: "Interpret." }]);

    expect(invokeMock).toHaveBeenCalledTimes(4);
    expect(invokeMock.mock.calls[2][0].messages[1].content).toContain("Detailed position evidence");
    expect(invokeMock.mock.calls[3][0].messages[1].content).toContain("Compact position evidence");
    expect(result.message).toBe("Final integrated reading.");
  });

});
