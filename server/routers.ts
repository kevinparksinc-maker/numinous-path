import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { invokeLLM } from "./_core/llm";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { buildCompanionPrompt } from "./companion-prompt";
import { z } from "zod";
import { TRPCError } from "@trpc/server";

const activeReadingSchema = z.object({
  id: z.string().min(1),
  createdAt: z.string().min(1),
  method: z.enum(["tarot", "iching", "lunar"]),
  spreadName: z.string().min(1).max(120),
  intention: z.string().max(1200),
  cards: z.array(z.object({
    position: z.string().min(1).max(120),
    card: z.string().min(1).max(120),
    reversed: z.boolean(),
  })).min(1).max(10),
  initialReading: z.string().max(50000),
  kabbalahLayer: z.boolean().optional(),
});

const companionMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().min(1).max(50000),
});

export const appRouter = router({
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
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

  spreadArchitect: router({
    design: publicProcedure
      .input(z.object({
        question: z.string().trim().min(8).max(1200),
        method: z.enum(["tarot", "lunar"]),
        kabbalahLayer: z.boolean().default(true),
      }))
      .mutation(async ({ input }) => {
        try {
          const response = await invokeLLM({
            model: process.env.GROQ_API_KEY ? (process.env.GROQ_MODEL || "openai/gpt-oss-120b") : "claude-sonnet-4-6",
            maxTokens: 1100,
            messages: [
              {
                role: "system",
                content: [
                  "You are the Numinous Spread Architect. Design a Tarot spread around the user's exact question.",
                  "Do not select a preset layout or force a fixed card count. First identify what the question actually needs to investigate, then use only enough distinct positions to cover those dimensions.",
                  "Use 2 to 10 positions. Most focused questions need 3 to 6; use more only when the question genuinely contains several separate dimensions.",
                  "Every position must investigate a different aspect and must be phrased as a precise question that its card will answer in the context of the user's question.",
                  "Avoid generic labels such as Past, Present, Future unless the question specifically calls for chronology. Avoid duplicate positions, vague spiritual filler, leading questions, and positions that assume another person's private thoughts or guarantee an outcome.",
                  "Include a concise spread name and description. Return ONLY valid JSON with exactly this shape: {\"name\": string, \"description\": string, \"positions\": string[]}.",
                  "Each position should begin with a short distinct label followed by a colon and a clear question. Do not include card meanings in the positions.",
                  input.kabbalahLayer
                    ? "For each position, append one fitting Tree of Life lens in square brackets, formatted exactly as [Sephirah: Name]. Choose only from Keter, Chokmah, Binah, Chesed, Geburah, Tiferet, Netzach, Hod, Yesod, and Malkuth. Treat this as an optional interpretive lens, not a fixed meaning."
                    : "Do not assign Sephiroth or add any Kabbalah labels.",
                  "The spread method is " + input.method + ".",
                ].join("\n"),
              },
              { role: "user", content: "Design a spread for this exact question:\n" + input.question },
            ],
          });
          const raw = response.choices[0]?.message?.content;
          const content = typeof raw === "string" ? raw.trim() : "";
          const json = content.match(/\{[\s\S]*\}/)?.[0];
          if (!json) throw new Error("SPREAD_DESIGN_EMPTY");
          const parsed = JSON.parse(json) as { name?: unknown; description?: unknown; positions?: unknown };
          const result = z.object({
            name: z.string().trim().min(1).max(60),
            description: z.string().trim().min(1).max(220),
            positions: z.array(z.string().trim().min(8).max(180)).min(2).max(10),
          }).parse(parsed);
          const normalized = result.positions.map((position) => position.trim());
          if (new Set(normalized.map((position) => position.toLowerCase())).size !== normalized.length) {
            throw new Error("SPREAD_DESIGN_DUPLICATE_POSITIONS");
          }
          return { ...result, positions: normalized };
        } catch (error) {
          const detail = error instanceof Error ? error.message : "";
          const code = detail.includes("NOT_CONFIGURED") || detail.includes("not configured") ? "AI_NOT_CONFIGURED" :
            detail.includes("RATE_LIMITED") ? "AI_RATE_LIMITED" :
            detail.includes("SPREAD_DESIGN") ? "AI_SPREAD_DESIGN_FAILED" : "AI_PROVIDER_ERROR";
          console.warn("[Spread Architect] Design failure:", code);
          const messages: Record<string, string> = {
            AI_NOT_CONFIGURED: "AI_NOT_CONFIGURED: Numinous needs its AI provider configured.",
            AI_RATE_LIMITED: "AI_RATE_LIMITED: The AI usage limit was reached. Please retry later.",
            AI_SPREAD_DESIGN_FAILED: "AI_SPREAD_DESIGN_FAILED: Numinous could not produce a valid spread. Please try again or write the positions yourself.",
            AI_PROVIDER_ERROR: "AI_PROVIDER_ERROR: The spread could not be designed. Please try again.",
          };
          throw new TRPCError({ code: "SERVICE_UNAVAILABLE", message: messages[code] });
        }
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
          const response = await invokeLLM({
            model: process.env.GROQ_API_KEY ? (process.env.GROQ_MODEL || "openai/gpt-oss-120b") : "claude-sonnet-4-6",
            maxTokens: input.reading.method === "lunar" ? 3000 : 2200,
            messages: [
              { role: "system", content: buildCompanionPrompt(input.reading) },
              ...input.messages.slice(-12).map(message => ({ ...message, content: message.content.slice(0, 3000) })),
            ],
          });
          const content = response.choices[0]?.message?.content;
          const message = typeof content === "string" ? content.trim() : "";
          if (!message) throw new Error("GROQ_EMPTY_RESPONSE: No text returned.");
          return { message };
        } catch (error) {
          // Never return raw provider error bodies or request data.
          const detail = error instanceof Error ? error.message : "";
          const code =
            detail.includes("GROQ_NOT_CONFIGURED") || detail.includes("not configured") ? "AI_NOT_CONFIGURED" :
            detail.includes("GROQ_AUTH_FAILED") ? "AI_AUTH_FAILED" :
            detail.includes("GROQ_RATE_LIMITED") ? "AI_RATE_LIMITED" :
            detail.includes("GROQ_TIMEOUT") ? "AI_TIMEOUT" :
            detail.includes("GROQ_EMPTY_RESPONSE") ? "AI_EMPTY_RESPONSE" :
            "AI_PROVIDER_ERROR";
          console.warn("[Companion] AI provider failure:", code);
          const userMessages: Record<string,string> = {
            AI_NOT_CONFIGURED: "AI_NOT_CONFIGURED: Numinous Path needs GROQ_API_KEY in Render environment settings.",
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
