type Turn = { role: "system" | "user" | "assistant"; content: string };

/** Full-size reading in one call through Gemini's OpenAI-compatible endpoint. */
const BACKUP_MODELS = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-3.1-flash-lite"];

/** Tries each model once, in order, until one answers. */
export async function invokeGemini(messages: Turn[]): Promise<string> {
  const models = [...new Set([process.env.GEMINI_MODEL || BACKUP_MODELS[0], ...BACKUP_MODELS])];
  let lastError: unknown;
  for (const model of models) {
    try {
      return await askModel(model, messages);
    } catch (error) {
      lastError = error;
      console.warn("[Gemini] " + model + " failed:", error instanceof Error ? error.message.slice(0, 120) : error);
    }
  }
  throw lastError;
}

async function askModel(model: string, messages: Turn[]): Promise<string> {
  const response = await fetch("https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: "Bearer " + process.env.GEMINI_API_KEY,
    },
    body: JSON.stringify({
      model,
      messages,
      max_tokens: 8000,
      reasoning_effort: "low",
    }),
    signal: AbortSignal.timeout(45_000),
  });
  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new Error("GEMINI_REQUEST_FAILED " + response.status + ": " + body.slice(0, 300));
  }
  const data = (await response.json()) as { choices?: { message?: { content?: string } }[] };
  const text = data.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error("GEMINI_EMPTY_RESPONSE");
  return text;
}
