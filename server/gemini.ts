import { ApiProviderError, apiKeys } from "./api-keys";

type Turn = { role: "system" | "user" | "assistant"; content: string };
type GeminiOptions = {
  maxTokens?: number;
  responseFormat?: "json_object";
};

const BACKUP_MODELS = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-3.1-flash-lite"];
const TOTAL_BUDGET_MS = 90_000;
const MAX_ATTEMPT_MS = 30_000;

/**
 * Tries every configured key for key-specific failures, then advances models for
 * transient/model failures. Every fetch is bounded by the remaining 90-second budget.
 */
export async function invokeGemini(messages: Turn[], options: GeminiOptions = {}): Promise<string> {
  const keys = apiKeys("GEMINI");
  if (!keys.length) throw new ApiProviderError("GEMINI", "not_configured");
  const models = [...new Set([process.env.GEMINI_MODEL || BACKUP_MODELS[0], ...BACKUP_MODELS])];
  const deadline = Date.now() + TOTAL_BUDGET_MS;
  let lastError: unknown = new ApiProviderError("GEMINI", "not_configured");

  for (const model of models) {
    for (const key of keys) {
      const remainingMs = deadline - Date.now();
      if (remainingMs <= 0) throw new ApiProviderError("GEMINI", "timeout");
      try {
        return await askModel(model, key.value, messages, Math.min(MAX_ATTEMPT_MS, remainingMs), options);
      } catch (error) {
        lastError = error;
        const failure = error instanceof ApiProviderError ? error : new ApiProviderError("GEMINI", "network");
        console.warn("[Gemini] attempt failed:", {
          model,
          keyName: key.name,
          reason: failure.reason,
          status: failure.status,
        });
        // Credentials and quota are key-specific. Other failures advance the model.
        if (failure.reason === "auth" || failure.reason === "rate_limit") continue;
        break;
      }
    }
  }
  throw lastError;
}

async function askModel(
  model: string,
  apiKey: string,
  messages: Turn[],
  timeoutMs: number,
  options: GeminiOptions,
): Promise<string> {
  let response: Response;
  try {
    response = await fetch("https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: "Bearer " + apiKey,
      },
      body: JSON.stringify({
        model,
        messages,
        max_tokens: options.maxTokens ?? 8000,
        reasoning_effort: "low",
        ...(options.responseFormat ? { response_format: { type: options.responseFormat } } : {}),
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    if (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")) {
      throw new ApiProviderError("GEMINI", "timeout");
    }
    throw new ApiProviderError("GEMINI", "network");
  }

  if (!response.ok) {
    const status = response.status;
    const reason = status === 401 || status === 403
      ? "auth"
      : status === 429
        ? "rate_limit"
        : status === 408 || status === 425 || status >= 500
          ? "server"
          : "request";
    throw new ApiProviderError("GEMINI", reason, status);
  }

  let data: { choices?: { message?: { content?: string } }[] };
  try {
    data = await response.json() as { choices?: { message?: { content?: string } }[] };
  } catch {
    throw new ApiProviderError("GEMINI", "server", response.status);
  }
  const text = data.choices?.[0]?.message?.content?.trim();
  if (!text) throw new ApiProviderError("GEMINI", "empty");
  return text;
}
