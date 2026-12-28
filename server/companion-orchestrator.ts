import type { ActiveReading, CardSelection } from "../shared/reading";
import { buildCompanionPrompt } from "./companion-prompt";
import { buildUnifiedSynthesisContext } from "../lib/unified-synthesis";
import { buildSpreadSynthesisContext } from "../lib/spread-synthesis";
import { buildPositionIntelligenceContext, buildRelationshipAnalysisInstruction } from "../lib/spread-intelligence";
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
  return messages.map((message) => {
    return (message.role === "user" ? "READER" : "NUMINOUS") + ": " + message.content;
  }).join("\n\n");
}

async function prepareConversation(messages: CompanionTurn[]): Promise<{ messages: CompanionTurn[]; stages: number }> {
  const selected = messages.slice(-4);
  const serialized = selected.map((message) =>
    (message.role === "user" ? "READER" : "NUMINOUS") + ": " + message.content
  ).join("\n\n");
  if (serialized.length <= 12000) return { messages: selected, stages: 0 };

  // Long chat turns are distilled in bounded chunks rather than silently sliced.
  // The distillation instruction preserves exact questions, names, numbers,
  // explicit facts, and constraints while removing repetition.
  const chunks: string[] = [];
  for (let offset = 0; offset < serialized.length; offset += 5500) {
    chunks.push(serialized.slice(offset, offset + 5500));
  }
  const summaries: string[] = [];
  for (const chunk of chunks) {
    const result = await invokeLLM({
      model: modelName(),
      maxTokens: 900,
      reasoningEffort: "low",
      messages: [
        {
          role: "system",
          content: "Distill this segment of a Numinous Path conversation for a later answer. Preserve the reader's exact question wording where present, all named entities, dates, amounts, card names, positions, explicit facts, preferences, constraints, corrections, and unresolved asks. Do not infer or invent. Remove repetition and conversational filler. Clearly label whether statements came from the reader or Numinous.",
        },
        { role: "user", content: chunk },
      ],
    });
    const summary = responseText(result);
    if (!summary) throw new Error("COMPANION_CONTEXT_DISTILL_EMPTY: Long conversation context could not be distilled.");
    summaries.push(summary);
  }

  const merged = await invokeLLM({
    model: modelName(),
    maxTokens: 1600,
    reasoningEffort: "low",
    messages: [
      {
        role: "system",
        content: "Merge these conversation distillations into one faithful context brief. Preserve the latest reader question verbatim if quoted, plus all facts, names, numbers, constraints, corrections, and relevant prior interpretation. Do not add facts or collapse distinct subjects.",
      },
      { role: "user", content: summaries.join("\n\n") },
    ],
  });
  const mergedText = responseText(merged);
  if (!mergedText) throw new Error("COMPANION_CONTEXT_DISTILL_EMPTY: Long conversation context could not be consolidated.");
  return {
    messages: [{ role: "user", content: "DISTILLED CONVERSATION CONTEXT (all details preserved as faithfully as possible):\n" + mergedText }],
    stages: summaries.length + 1,
  };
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
    initialReading: "",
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
          buildPositionIntelligenceContext(subset),
        ].join("\n\n")
      : buildCompanionPrompt(subset),
    "STAGED INTERPRETATION — POSITION ANALYSIS, NOT THE FINAL READING",
    "Analyze only the supplied positions in this batch. State the exact symbol's direct message, position-specific meaning, orientation, and strongest relevance to the reader's question. Do not invent missing evidence.",
    "Return concise but substantive evidence notes preserving each symbol's distinct contribution and any tension or agreement. Do not write the final whole-spread reading.",
    "This is analysis batch " + batchNumber + " of " + totalBatches + ".",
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
  const preparedConversation = await prepareConversation(messages);
  const conversationMessages = preparedConversation.messages;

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
        conversationMessages,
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

  // A dedicated pass sees every position at once, so relationships cannot be
  // lost merely because detailed card analysis was split into small batches.
  stageCount += 1;
  const relationshipResult = await invokeLLM({
    model: modelName(),
    maxTokens: 1500,
    reasoningEffort: "low",
    messages: [
      {
        role: "system",
        content: "You are the Numinous Path whole-spread relationship analyst. Analyze the spread as one connected structure. Do not write the final reading.\n\n"
          + buildRelationshipAnalysisInstruction(reading, reading.cards)
          + (liveCast.length ? "\n\nCONSULTATION-WIDE LIVE I CHING CAST (independent evidence):\n" + liveCast.map((entry) => entry.card).join("\n") + "\nCompare this cast with the Tarot pattern without conflating it with mapped hexagrams." : ""),
      },
      { role: "user", content: conversationContext(conversationMessages) },
    ],
  });
  const relationshipMap = responseText(relationshipResult);
  if (!relationshipMap) throw new Error("COMPANION_RELATIONSHIP_EMPTY: Whole-spread relationship analysis returned no text.");

  // The final pass receives the complete master framework without repeating
  // the raw card register; all position evidence arrives through stage notes.
  const finalSystem = [
    buildCompanionPrompt(reading, { includeEvidence: false }),
    "FINAL SYNTHESIS — COMPLETE READING",
    "The position evidence notes below cover every Tarot position (or every position for a non-Unified method). The whole-spread relationship map is a separate required evidence source. Synthesize every position with that relationship map, the consultation-level live I Ching cast where present, and the original question. Preserve each position's direct message and explain how the cards reinforce, contradict, qualify, intensify, redirect, or resolve one another. Trace the spread's overall progression without forcing a timeline onto a non-sequential layout. Preserve mapped angel and hexagram, Kabbalah, and every eligible Nakshatra/decan/Manzil overlay. Identify convergence and disagreement without forcing agreement. Do not omit a position merely because another stage covered it.",
    "Deliver one complete, natural, continuous Numinous reading in the required voice. Do not mention stages, batches, internal analysis, or orchestration. Do not produce a report, checklist, or separate system chapters. Answer the reader's latest question directly when this is a follow-up; for an initial request, give the full integrated reading.",
  ].join("\n\n");

  const finalUserContent = [
    "COMPLETE POSITION EVIDENCE NOTES",
    evidenceNotes.join("\n\n"),
    "REQUIRED WHOLE-SPREAD RELATIONSHIP MAP",
    relationshipMap,
    "READER CONVERSATION",
    conversationContext(conversationMessages),
  ].join("\n\n");

  let finalResult: Awaited<ReturnType<typeof invokeLLM>>;
  try {
    finalResult = await invokeLLM({
      model: modelName(),
      maxTokens: conversationMessages.length === 1 ? 3000 : 1800,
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
          { role: "user", content: noteBatch.join("\n\n") },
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
            compactNotes.join("\n\n"),
            "REQUIRED WHOLE-SPREAD RELATIONSHIP MAP",
            relationshipMap,
            "READER CONVERSATION",
            conversationContext(conversationMessages),
          ].join("\n\n"),
        },
      ],
    });
  }
  const message = responseText(finalResult);
  if (!message) throw new Error("GROQ_EMPTY_RESPONSE: Final synthesis returned no text.");
  return { message, stages: preparedConversation.stages + stageCount + 1 };
}
