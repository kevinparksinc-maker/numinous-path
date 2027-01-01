import type { ActiveReading, CardSelection } from "../shared/reading";
import { buildCompanionPrompt } from "./companion-prompt";
import { buildUnifiedSynthesisContext } from "../lib/unified-synthesis";
import { buildSpreadSynthesisContext } from "../lib/spread-synthesis";
import { invokeLLM } from "./_core/llm";
import { invokeGemini } from "./gemini";
import { apiKeys } from "./api-keys";

type CompanionTurn = { role: "user" | "assistant"; content: string };

const POSITION_BATCH_SIZE = 3;
const STAGE_MAX_TOKENS = 1500;

function modelName() {
  return apiKeys("GROQ").length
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
        ].join("\n\n")
      : buildCompanionPrompt(subset),
    reading.method === "angelic"
      ? "INDIVIDUAL ANGEL CARD INTERPRETATION — READER-FACING TEXT"
      : "STAGED INTERPRETATION — POSITION ANALYSIS, NOT THE FINAL READING",
    "LANGUAGE RULE FOR ALL STAGES: Use simple, natural language in internal evidence notes and final interpretation. Preserve authentic, established spiritual and tradition-specific terms when they are accurate and meaningful; do not remove or genericize them just because they are esoteric. Explain unfamiliar terms plainly when needed. Avoid invented, awkward, academic, clinical, corporate, inflated, or needlessly complicated wording. Do not copy confusing spread labels into interpretive prose; express their meaning clearly while preserving the purpose of each position. Avoid vague filler and phrases that sound profound without making a specific point.",
    reading.method === "angelic"
      ? "Interpret only the single named angel in its exact position. Write 1–2 substantive paragraphs that explain its distinct message, why it matters in this position, and how it relates to the reader's actual question. Use reference themes internally, but do not expose theme lists, angel numbers, choir/group names, catalog metadata, or sources. Do not invent correspondences or circumstances. The result will appear directly beneath this individual card."
      : "Analyze only the supplied positions in this batch. State the exact symbol's direct message, position-specific meaning, orientation, and strongest relevance to the reader's question. Do not invent missing evidence. Return concise but substantive evidence notes preserving each symbol's distinct contribution and any tension or agreement. Do not write the final whole-spread reading.",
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
): Promise<{ message: string; stages: number; cardInterpretations?: Array<{ position: string; card: string; interpretation: string }> }> {
  // Gemini first: the whole reading in one call. Groq's staged path is the backup.
  if (apiKeys("GEMINI").length) {
    try {
      const message = await invokeGemini([
        { role: "system", content: buildCompanionPrompt(reading) },
        ...messages,
      ]);
      const cardInterpretations: Array<{ position: string; card: string; interpretation: string }> = [];
      if (reading.method === "angelic") {
        for (const card of reading.cards) {
          const singleCardReading: ActiveReading = { ...reading, cards: [card], initialReading: "" };
          const cardSystem = [
            buildCompanionPrompt(singleCardReading),
            "INDIVIDUAL ANGEL CARD INTERPRETATION — READER-FACING TEXT",
            "Interpret only the named angel in the exact position shown. Write 1–2 substantive paragraphs in clear, natural language. Explain the angel's distinct message here, how it answers or informs the reader's question, and what this position contributes. Address the actual subject of the question rather than automatically addressing the reader. Use the angel's verified thematic evidence internally, but never list or expose database themes, angel numbers, choir names, group numbers, catalog details, or source metadata. Do not invent unsupported correspondences or circumstances. This is symbolic guidance, not a guaranteed prediction.",
          ].join("\n\n");
          const interpretation = await invokeGemini([
            { role: "system", content: cardSystem },
            ...messages,
          ], { maxTokens: 1200 });
          if (!interpretation.trim()) throw new Error("ANGEL_CARD_INTERPRETATION_EMPTY");
          cardInterpretations.push({ position: card.position, card: card.card, interpretation: interpretation.trim() });
        }
      }
      return { message, stages: 1 + cardInterpretations.length, cardInterpretations };
    } catch (error) {
      console.warn("[Gemini] failed, using Groq:", error instanceof Error ? error.message : error);
    }
  }
  const preparedConversation = await prepareConversation(messages);
  const conversationMessages = preparedConversation.messages;

  const liveCast = reading.method === "unified"
    ? reading.cards.filter((entry) => entry.position.startsWith("I Ching"))
    : [];
  const positions = reading.method === "unified"
    ? reading.cards.filter((entry) => entry.position.startsWith("Tarot"))
    : reading.cards;
  const batches = splitIntoBatches(positions, reading.method === "angelic" ? 1 : POSITION_BATCH_SIZE);
  const evidenceNotes: string[] = [];
  const cardInterpretations: Array<{ position: string; card: string; interpretation: string }> = [];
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
      if (reading.method === "angelic" && batch.length === 1) {
        cardInterpretations.push({
          position: batch[0].position,
          card: batch[0].card,
          interpretation: note.trim(),
        });
      }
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

  // The final pass receives the complete master framework without repeating
  // the raw card register; all position evidence arrives through stage notes.
  const finalSystem = [
    buildCompanionPrompt(reading, { includeEvidence: false }),
    ...(reading.method === "angelic" ? [
      "ANGELIC FINAL-READING REQUIREMENT: Give every drawn angel a distinct, unmistakable interpretation by name and exact position. Explain what it says there and how it connects with the other angels. Weave all of the messages into one coherent, continuous reading that answers the reader’s question. Do not use titled or numbered position sections. Never include angel numbers, choir names or group numbers, database descriptions, theme lists, catalog metadata, research notes, source citations, or deck-guidebook details in the reader-facing answer. Do not call the selections “angel cards.”"
    ] : []),
    "FINAL SYNTHESIS — COMPLETE READING",
    "FINAL LANGUAGE ENFORCEMENT: The master Numinous voice is authoritative and must not be changed by the spread, position titles, method, correspondences, or intermediate evidence notes. Write in simple, natural language that an ordinary person can understand. Preserve authentic spiritual vocabulary, symbolism, mystery, and the distinct character of the selected tradition; do not strip out meaningful traditional terms or make every system sound generic. Explain unfamiliar terms plainly when needed. Replace only wording that is awkward, invented, inflated, academic, or needlessly complicated with clear everyday language. Preserve depth through specific, well-supported interpretation and synthesis, not jargon or empty grand-sounding phrases.",
    "The position evidence notes below cover every Tarot position (or every position for a non-Unified method). They are the detailed findings from the staged analysis, not optional context. Synthesize all of them with the consultation-level live I Ching cast and the original question. Preserve each position's direct message, mapped angel and mapped hexagram, Kabbalah, and every eligible Nakshatra/decan/Manzil overlay. Identify convergence and disagreement without forcing agreement. Do not omit a position merely because another stage covered it.",
    "Deliver one complete, natural, continuous Numinous reading in the required voice. Do not mention stages, batches, internal analysis, or orchestration. Do not produce a report, checklist, or separate system chapters. Answer the reader's latest question directly when this is a follow-up; for an initial request, give the full integrated reading.",
  ].join("\n\n");

  const finalUserContent = [
    "COMPLETE POSITION EVIDENCE NOTES",
    evidenceNotes.join("\n\n"),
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
            "READER CONVERSATION",
            conversationContext(conversationMessages),
          ].join("\n\n"),
        },
      ],
    });
  }
  const message = responseText(finalResult);
  if (!message) throw new Error("GROQ_EMPTY_RESPONSE: Final synthesis returned no text.");
  return {
    message,
    stages: preparedConversation.stages + stageCount + 1,
    ...(reading.method === "angelic" ? { cardInterpretations } : {}),
  };
}
