import type { ActiveReading, CardSelection } from "../shared/reading";
import { buildCompanionPrompt } from "./companion-prompt";
import { buildUnifiedSynthesisContext } from "../lib/unified-synthesis";
import { buildSpreadSynthesisContext } from "../lib/spread-synthesis";
import { invokeLLM } from "./_core/llm";

type CompanionTurn = { role: "user" | "assistant"; content: string };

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

function conversationContext(messages: CompanionTurn[]): string {
  return messages.slice(-4).map((message) => {
    const content = message.content.length > 6000 ? message.content.slice(-6000) : message.content;
    return (message.role === "user" ? "READER" : "NUMINOUS") + ": " + content;
  }).join("\n\n");
}

async function interpretBatch(
  reading: ActiveReading,
  cards: CardSelection[],
  messages: CompanionTurn[],
  batchNumber: number,
  totalBatches: number,
): Promise<string> {
  const subset: ActiveReading = {
    ...reading,
    cards,
    initialReading: reading.initialReading,
  };
  const system = [
    reading.method === "unified"
      ? [
          "You are a Numinous Path position analyst. This is an intermediate evidence-analysis stage, not the final reading.",
          "Tarot is the primary witness in each supplied position. Interpret the actual card, position, orientation, mapped Shem angel, mapped King Wen hexagram, Kabbalah, and every eligible Nakshatra/decan/Manzil overlay as distinct but interacting evidence.",
          "The consultation-level live I Ching cast is independent of the Tarot-to-hexagram crosswalk. Preserve the supplied primary figure, changing lines, and relating figure; do not recalculate or conflate them.",
          "State the direct, specific message of every supplied Tarot position and each active correspondence. Explain why each appears in that position and what it contributes to the actual question. Preserve meaningful agreements and contradictions. Never invent missing correspondences or circumstances.",
          "The Tarot–angel and Tarot–hexagram pairings are Numinous interpretive crosswalks, not universal historical attributions. Nakshatra, decan, and Manzil are overlays only on eligible numbered Minor Arcana Two through Ten. No chakras.",
          "Return substantive but compact evidence notes, retaining every position label. Do not write the final whole-spread reading, list generic dictionary meanings, or mention internal stages.",
          "Original question: " + (reading.intention || "No question supplied; do not invent one."),
          "Spread: " + reading.spreadName,
          buildUnifiedSynthesisContext(subset),
          buildSpreadSynthesisContext(subset),
        ].join("\n\n")
      : buildCompanionPrompt(subset),
    "STAGED INTERPRETATION — POSITION ANALYSIS, NOT THE FINAL READING",
    "Analyze only the supplied positions in this batch. State the exact symbol's direct message, position-specific meaning, orientation, and strongest relevance to the reader's question. Do not invent missing evidence.",
    "Return concise but substantive evidence notes preserving each symbol's distinct contribution and any tension or agreement. Do not write the final whole-spread reading.",
    "This is analysis batch " + batchNumber + " of " + totalBatches + ".",
    reading.initialReading ? "Saved reading source note: " + reading.initialReading.slice(0, 4500) : "",
  ].filter(Boolean).join("\n\n");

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
  messages: CompanionTurn[],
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
    evidenceNotes.join("\\n\\n"),
    "READER CONVERSATION",
    conversationContext(messages),
  ].join("\\n\\n");

  let finalResult: Awaited<ReturnType<typeof invokeLLM>>;
  try {
    finalResult = await invokeLLM({
      model: modelName(),
      maxTokens: messages.length === 1 ? 3000 : 1800,
      reasoningEffort: "low",
      messages: [
        { role: "system", content: finalSystem },
        { role: "user", content: finalUserContent },
      ],
    });
  } catch (error) {
    const detail = error instanceof Error ? error.message : "";
    if (!detail.includes("GROQ_INPUT_TOO_LARGE")) throw error;

    // If the final synthesis alone is too large, compact the position notes
    // in small independent calls, then retry the master synthesis once.
    const compactNotes: string[] = [];
    for (let index = 0; index < evidenceNotes.length; index += 2) {
      const noteBatch = evidenceNotes.slice(index, index + 2);
      const compacted = await invokeLLM({
        model: modelName(),
        maxTokens: 900,
        reasoningEffort: "low",
        messages: [
          {
            role: "system",
            content: "Compress these divination position findings into a faithful evidence ledger. Preserve every position label, card, mapped angel, mapped hexagram, live-cast distinction, Kabbalah detail, eligible Nakshatra/decan/Manzil overlay, and meaningful tension. Do not add meanings or omit evidence. Return compact prose.",
          },
          { role: "user", content: noteBatch.join("\\n\\n") },
        ],
      });
      const compactText = responseText(compacted);
      if (!compactText) throw new Error("COMPANION_COMPACTION_EMPTY: Evidence compaction returned no text.");
      compactNotes.push(compactText);
    }

    finalResult = await invokeLLM({
      model: modelName(),
      maxTokens: messages.length === 1 ? 3000 : 1800,
      reasoningEffort: "low",
      messages: [
        { role: "system", content: finalSystem },
        {
          role: "user",
          content: [
            "COMPACTED COMPLETE POSITION EVIDENCE",
            compactNotes.join("\\n\\n"),
            "READER CONVERSATION",
            conversationContext(messages),
          ].join("\\n\\n"),
        },
      ],
    });
  }
  const message = responseText(finalResult);
  if (!message) throw new Error("GROQ_EMPTY_RESPONSE: Final synthesis returned no text.");
  return { message, stages: stageCount + 1 };
}
