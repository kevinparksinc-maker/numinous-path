import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { invokeLLM } from "./_core/llm";
import { invokeGemini } from "./gemini";
import { ApiProviderError, apiKeys } from "./api-keys";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { runStagedCompanionReply } from "./companion-orchestrator";
import { z } from "zod";
import { TRPCError } from "@trpc/server";

const activeReadingSchema = z.object({
  id: z.string().min(1),
  createdAt: z.string().min(1),
  method: z.enum(["tarot", "iching", "lunar", "angelic", "unified"]),
  spreadName: z.string().min(1).max(120),
  intention: z.string().max(1200),
  cards: z.array(z.object({
    position: z.string().min(1).max(120),
    card: z.string().min(1).max(1800),
    reversed: z.boolean(),
  })).min(1).max(11),
  initialReading: z.string().max(50000),
});

const companionMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().min(1).max(50000),
});

function parseSpreadDesign(content: string) {
  const start = content.indexOf("{");
  const end = content.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("SPREAD_DESIGN_EMPTY");
  const parsed = JSON.parse(content.slice(start, end + 1)) as {
    name?: unknown;
    description?: unknown;
    positions?: unknown;
  };
  const validation = z.object({
    name: z.string().trim().min(1),
    description: z.string().trim().min(1),
    positions: z.array(z.string().trim().min(4)).min(2).max(10),
  }).safeParse(parsed);
  if (!validation.success) throw new Error("SPREAD_DESIGN_INVALID: Gemini/Groq returned an invalid spread structure.");
  const result = validation.data;
  const name = result.name.slice(0, 60).trim();
  const description = result.description.slice(0, 220).trim();
  const positions = result.positions.map((position) => position.trim().slice(0, 180).trim());
  if (new Set(positions.map((position) => position.toLowerCase())).size !== positions.length) {
    throw new Error("SPREAD_DESIGN_DUPLICATE_POSITIONS");
  }
  return { name, description, positions };
}

export const appRouter = router({
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,

  spreadArchitect: router({
    design: publicProcedure
      .input(z.object({
        question: z.string().trim().max(1200).default(""),
        method: z.enum(["tarot", "lunar", "iching", "angelic", "unified"]),
      }))
      .mutation(async ({ input }) => {
        try {
          const openConsultation = !input.question;
          const request: Parameters<typeof invokeLLM>[0] = {
            model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
            maxTokens: 3000,
            responseFormat: { type: "json_object" },
            reasoningEffort: "low",
            messages: [
              {
                role: "system",
                content: [
                  "You are the Numinous Spread Architect. Design a divination spread for the selected method, using the reader's exact question when one is supplied.",
                  "Do not select a preset layout or force a fixed card count. Identify the distinct dimensions that need examination, then use only enough positions to cover them.",
                  "Use 2 to 10 positions. Focused matters usually need 2 to 5; use more only when genuinely necessary.",
                  "Every position must examine a different dimension and be phrased as a clear, specific question or investigative focus. Avoid duplicates, vague spiritual filler, leading questions, assumed personal circumstances, another person's private thoughts, and guaranteed outcomes.",
                  "Use simple, natural, everyday language for the spread name, description, position labels, and questions. Keep the wording clear and easy to understand, but preserve the authentic spiritual language and character of the selected tradition. Do not remove established Tarot, I Ching, Kabbalistic, angelic, or other meaningful spiritual terms just because they are spiritual or traditional. Avoid invented, awkward, academic, clinical, corporate, or needlessly complicated phrases such as latent capacity, external block, celestial catalyst, practical integration, or archetypal expression. Use a traditional term when it is accurate and meaningful; explain it plainly when needed. Keep the spread's investigative depth and spiritual character while saying things simply.",
                  input.method === "unified"
                    ? "This is the Tarot-centered Unified Oracle. Every position receives one Tarot card; each card activates its deterministic mapped Shem angel and King Wen hexagram. The consultation receives one independent live six-line I Ching cast, shared across the spread. Only numbered Minor Arcana Two through Ten receive Nakshatra, decan, astrology, and Manzil overlays. Do not draw an independent Nakshatra. Kabbalah is a secondary Tarot lens. The mapped angel and hexagram enrich the position but never override its exact purpose."
                    : input.method === "iching"
                      ? "This is an I Ching spread. Each position will receive its own complete six-line cast. Design positions as distinct aspects for separate I Ching consultations, not Tarot card meanings or card positions."
                      : input.method === "lunar"
                        ? "This is Lunar Mansion divination using the 36 numbered Minor Arcana decans. Every position will receive one numbered decan card."
                        : input.method === "angelic"
                          ? "This is Angelic Wisdom using the 72 Shem HaMephorash angels and six separate supplementary archangels. Each position receives one angel card; do not mix the six supplementary cards into the numbered 72."
                          : "This is Tarot divination. Every position will receive one Tarot card.",
                  openConsultation
                    ? "No question was supplied. Design an open consultation that gives a useful reading of the reader's present condition, underlying influences, meaningful tension, and possible direction without inventing a specific life situation."
                    : "Build the spread around this exact question. Do not broaden it into a generic life reading.",
                  "Return ONLY valid JSON with exactly this shape: {\"name\": string, \"description\": string, \"positions\": string[]}. Each position should begin with a short label and then a precise question or focus. Do not include card meanings.",
                ].join("\n"),
              },
              { role: "user", content: openConsultation ? "Design an open " + input.method + " consultation. No question was supplied." : "Design a " + input.method + " spread for this exact question:\n" + input.question },
            ],
          };

          let designed: { name: string; description: string; positions: string[] } | undefined;
          if (apiKeys("GEMINI").length) {
            try {
              const generated = await invokeGemini(
                request.messages as Parameters<typeof invokeGemini>[0],
                { maxTokens: 3000, responseFormat: "json_object" },
              );
              // Validate the complete structured result before accepting Gemini.
              designed = parseSpreadDesign(generated);
            } catch (error) {
              console.warn("[Spread Architect] Gemini attempt failed validation/provider; falling back to Groq:", {
                errorName: error instanceof Error ? error.name : "UnknownError",
              });
            }
          }
          if (!designed) {
            const response = await invokeLLM(request);
            const raw = response.choices[0]?.message?.content;
            const content = typeof raw === "string" ? raw.trim() : "";
            designed = parseSpreadDesign(content);
          }
          return designed;
        } catch (error) {
          const failure = error instanceof ApiProviderError ? error : undefined;
          const detail = error instanceof Error ? error.message : "";
          const code = failure?.reason === "not_configured" || detail.includes("not configured") ? "AI_NOT_CONFIGURED"
            : failure?.reason === "input_too_large" ? "AI_INPUT_TOO_LARGE"
            : failure?.reason === "rate_limit" ? "AI_RATE_LIMITED"
            : detail.includes("SPREAD_DESIGN") || error instanceof SyntaxError ? "AI_SPREAD_DESIGN_FAILED"
            : "AI_PROVIDER_ERROR";
          // Capture a bounded diagnostic (provider code/status or parser message),
          // but never log the prompt, question, or generated reading content.
          const diagnostic = detail
            .replace(/https?:\/\/\S+/g, "[url]")
            .replace(/[\r\n\t]+/g, " ")
            .slice(0, 240);
          console.warn("[Spread Architect] Design failure:", {
            code,
            errorName: error instanceof Error ? error.name : "UnknownError",
            diagnostic: diagnostic || undefined,
          });
          const messages: Record<string, string> = {
            AI_NOT_CONFIGURED: "AI_NOT_CONFIGURED: Numinous needs its AI provider configured.",
            AI_RATE_LIMITED: "AI_RATE_LIMITED: The AI usage limit was reached. Please retry later.",
            AI_INPUT_TOO_LARGE: "AI_INPUT_TOO_LARGE: This request exceeds Groq’s per-request token budget. Reduce the amount of context and retry.",
            AI_SPREAD_DESIGN_FAILED: "AI_SPREAD_DESIGN_FAILED: Numinous could not produce a valid spread. Please try again or write the positions yourself.",
            AI_PROVIDER_ERROR: "AI_PROVIDER_ERROR: The spread could not be designed. Please try again.",
          };
          throw new TRPCError({ code: "SERVICE_UNAVAILABLE", message: messages[code] });
        }
      }),
  }),

  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  companion: router({
    reply: publicProcedure
      .input(z.object({
        reading: activeReadingSchema,
        messages: z.array(companionMessageSchema).min(1).max(12),
      }))
      .mutation(async ({ input }) => {
        try {
          // Analyze bounded position batches, then synthesize their complete evidence
          // with the master Numinous framework. A 413 automatically splits a batch.
          const result = await runStagedCompanionReply(input.reading, input.messages);
          console.info("[Companion] Staged interpretation completed:", {
            readingId: input.reading.id,
            stages: result.stages,
            positionCount: input.reading.cards.length,
          });
          return { message: result.message, cardInterpretations: result.cardInterpretations ?? [] };
        } catch (error) {
          // Never return raw provider error bodies or request data.
          const failure = error instanceof ApiProviderError ? error : undefined;
          const detail = error instanceof Error ? error.message : "";
          const code =
            failure?.reason === "not_configured" || /not[ _]configured/i.test(detail) ? "AI_NOT_CONFIGURED" :
            failure?.reason === "input_too_large" ? "AI_INPUT_TOO_LARGE" :
            failure?.reason === "auth" ? "AI_AUTH_FAILED" :
            failure?.reason === "rate_limit" ? "AI_RATE_LIMITED" :
            failure?.reason === "timeout" ? "AI_TIMEOUT" :
            failure?.reason === "empty" ? "AI_EMPTY_RESPONSE" :
            "AI_PROVIDER_ERROR";
          const providerDiagnostic = detail.match(/status=(\d{3}) code=([a-zA-Z0-9_.-]{1,100})/);
          console.warn("[Companion] AI provider failure:", {
            code,
            httpStatus: providerDiagnostic ? Number(providerDiagnostic[1]) : undefined,
            providerErrorCode: providerDiagnostic?.[2],
          });
          const userMessages: Record<string,string> = {
            AI_NOT_CONFIGURED: "AI_NOT_CONFIGURED: Numinous Path needs GROQ_API_KEY in Render environment settings.",
            AI_INPUT_TOO_LARGE: "AI_INPUT_TOO_LARGE: This reading is too large for Groq’s current token budget. The cards are safe; reduce the request context and retry.",
            AI_AUTH_FAILED: "AI_AUTH_FAILED: The Groq API key was rejected. Check the key in Render.",
            AI_RATE_LIMITED: "AI_RATE_LIMITED: Groq's usage limit was reached. Please retry later.",
            AI_TIMEOUT: "AI_TIMEOUT: Groq took too long. Your reading remains saved.",
            AI_EMPTY_RESPONSE: "AI_EMPTY_RESPONSE: Groq returned no reading text. Please retry.",
            AI_PROVIDER_ERROR: "AI_PROVIDER_ERROR: The AI service could not complete this request. Check the Render logs.",
          };
          throw new TRPCError({ code: "SERVICE_UNAVAILABLE", message: userMessages[code] });
        }
      }),
  }),

  // TODO: add feature routers here, e.g.
  // todo: router({
  //   list: protectedProcedure.query(({ ctx }) =>
  //     db.getUserTodos(ctx.user.id)
  //   ),
  // }),
});

export type AppRouter = typeof appRouter;
