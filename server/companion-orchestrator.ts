import type { ActiveReading, CardSelection } from "../shared/reading";
import { buildCompanionPrompt } from "./companion-prompt";
import { invokeLLM } from "./_core/llm";

const POSITION_BATCH_SIZE = 3;
const STAGE_MAX_TOKENS = 1500;

function modelName() {
  return process.env.GROQ_API_KEY
    ? process.env.GROQ_MODEL || "openai/gpt-oss-120b"
    : "claude-sonnet-4-6";
}

function splitIntoBatches(cards: CardSelection[], size = POSITION_BATCH_SIZE): CardSelection[][] {
  const batches: CardSelection[][] = [];
  for (let index = 0; index < cards.length; index += size) {
    batches.push(cards.slice(index, index + size));
  }
  return batches;
}

function responseText(result: Awaited<ReturnType<typeof invokeLLM>>): string {
  const content = result.choices[0]?.message?.content;
  return typeof content === "string" ? content.trim() : "";
}

function conversationContext(messages: CompanionMessage[]): string {
  return messages.slice(-4).map((message) => {
    const content = message.content.length > 6000 ? message.content.slice(-6000) : message.content;
    return (message.role === "user" ? "READER" : "NUMINOUS") + ": " + content;
  }).join("\n\n");
}

async function interpretBatch(
  reading: ActiveReading,
  cards: CardSelection[],
  messages: Array<{ role: "user" | "assistant"; content: string }>,
  batchNumber: number,
  totalBatches: number,
): Promise<string> {
  const subset: ActiveReading = {
    ...reading,
    cards,
    initialReading: reading.initialReading,
  };
  const system = [
    buildCompanionPrompt(subset),
    "STAGED INTERPRETATION — POSITION ANALYSIS, NOT THE FINAL READING",
    "Analyze only the supplied positions in this batch. For every position, state the exact card or cast's direct message, its position-specific meaning, orientation, and the strongest relevance to the reader's original question. For Unified Oracle, interpret the mapped Shem angel, mapped King Wen hexagram, supplied Kabbalah, and every eligible Nakshatra/decan/Manzil overlay alongside the Tarot card. Preserve the consultation-wide live I Ching cast exactly and distinguish it from mapped hexagrams. Do not invent missing evidence. Do not write the final whole-spread reading, generic card dictionary entries, headings for the reader, or unrelated possibilities.",
    "Return concise but substantive evidence notes that preserve each symbol's distinct contribution and any tension or agreement visible within this batch. These notes will be supplied to the final synthesis stage.",
    "This is analysis batch " + batchNumber + " of " + totalBatches + ".",
  ].join("\n\n");

  const result = await invokeLLM({
    model: modelName(),
    maxTokens: STAGE_MAX_TOKENS,
    reasoningEffort: "low",
    messages: [
      { role: "system", content: system },
      {
        role: "user",
        content: "Original reading and current conversation:\n" + conversationContext(messages)
          + "\n\nInterpret the supplied positions as evidence for this conversation. Keep position labels intact.",
      },
    ],
  });
  const text = responseText(result);
  if (!text) throw new Error("COMPANION_STAGE_EMPTY: Position analysis returned no text.");
  return text;
}

/**
 * Runs bounded position-analysis calls, then one master synthesis call.
 * A 413 on a position batch automatically subdivides that batch; the saved
 * reading is never modified and every retry uses the original evidence.
 */
export async function runStagedCompanionReply(
  reading: ActiveReading,
  messages: CompanionMessage[],
): Promise<{ message: string; stages: number }> {
  const liveCast = reading.method === "unified"
    ? reading.cards.filter((entry) => entry.position.startsWith("I Ching"))
    : [];
  const positions = reading.method === "unified"
    ? reading.cards.filter((entry) => entry.position.startsWith("Tarot"))
    : reading.cards;
  const batches = splitIntoBatches(positions);
  const evidenceNotes: string[] = [];
  let stageCount = 0;

  const analyzeResiliently = async (batch: CardSelection[], label: string): Promise<void> => {
    stageCount += 1;
    try {
      const note = await interpretBatch(
        reading,
        [...liveCast, ...batch],
        messages,
        stageCount,
        Math.max(batches.length, stageCount),
      );
      evidenceNotes.push("POSITION EVIDENCE " + label + "\n" + note);
    } catch (error) {
      const detail = error instanceof Error ? error.message : "";
      if (detail.includes("GROQ_INPUT_TOO_LARGE") && batch.length > 1) {
        const midpoint = Math.ceil(batch.length / 2);
        await analyzeResiliently(batch.slice(0, midpoint), label + "a");
        await analyzeResiliently(batch.slice(midpoint), label + "b");
        return;
      }
      throw error;
    }
  };

  for (let index = 0; index < batches.length; index += 1) {
    await analyzeResiliently(batches[index], String(index + 1));
  }

  // The final pass receives the master interpretation framework and the live
  // consultation cast, while detailed Tarot evidence arrives as compact notes.
  const synthesisReading: ActiveReading = {
    ...reading,
    cards: liveCast,
    initialReading: "",
  };
  const finalSystem = [
    buildCompanionPrompt(synthesisReading),
    "FINAL SYNTHESIS — COMPLETE READING",
    "The position evidence notes below cover every Tarot position (or every position for a non-Unified method). They are the detailed findings from the staged analysis, not optional context. Synthesize all of them with the consultation-level live I Ching cast and the original question. Preserve each position's direct message, mapped angel and mapped hexagram, Kabbalah, and every eligible Nakshatra/decan/Manzil overlay. Identify convergence and disagreement without forcing agreement. Do not omit a position merely because another stage covered it.",
    "Deliver one complete, natural, continuous Numinous reading in the required voice. Do not mention stages, batches, internal analysis, or orchestration. Do not produce a report, checklist, or separate system chapters. Answer the reader's latest question directly when this is a follow-up; for an initial request, give the full integrated reading.",
  ].join("\n\n");

  const finalUserContent = [
    "COMPLETE POSITION EVIDENCE NOTES",
    evidenceNotes.join("\n\n"),
    "READER CONVERSATION",
    conversationContext(messages),
  ].join("\n\n");

  const finalResult = await invokeLLM({
    model: modelName(),
    maxTokens: messages.length === 1 ? 3000 : 1800,
    reasoningEffort: "low",
    messages: [
      { role: "system", content: finalSystem },
      { role: "user", content: finalUserContent },
    ],
  });
  const message = responseText(finalResult);
  if (!message) throw new Error("GROQ_EMPTY_RESPONSE: Final synthesis returned no text.");
  return { message, stages: stageCount + 1 };
}
