type Turn = { role: "system" | "user" | "assistant"; content: string };

/** Full-size reading in one call through Gemini's OpenAI-compatible endpoint. */
export async function invokeGemini(messages: Turn[]): Promise<string> {
  const response = await fetch("https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: "Bearer " + process.env.GEMINI_API_KEY,
    },
    body: JSON.stringify({
      model: process.env.GEMINI_MODEL || "gemini-3.8-flash",
      messages,
      max_tokens: 8000,
      reasoning_effort: "low",
    }),
    signal: AbortSignal.timeout(90_000),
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
