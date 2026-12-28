import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { groqEnv } = vi.hoisted(() => ({
  groqEnv: {
    groqApiKey: "test-secret",
    groqModel: "openai/gpt-oss-120b",
    aiPrimaryProvider: "groq",
    forgeApiKey: "",
    forgeApiUrl: "",
    forgeModel: "claude-sonnet-4-6",
    openRouterApiKey: "",
    openRouterModel: "openai/gpt-oss-120b",
  },
}));
vi.mock("../server/_core/env", () => ({ ENV: groqEnv }));
import { invokeLLM } from "../server/_core/llm";

describe("Numinous Path Groq companion", () => {
  beforeEach(() => {
    groqEnv.groqApiKey = "test-secret";
    groqEnv.aiPrimaryProvider = "groq";
    groqEnv.openRouterApiKey = "";
    groqEnv.forgeApiKey = "";
  });
  afterEach(() => vi.unstubAllGlobals());

  it("sends the reading context to the secure Groq server endpoint", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        id: "chat-1", created: 0, model: "openai/gpt-oss-120b",
        choices: [{ index: 0, message: { role: "assistant", content: "The Sun marks clarity." }, finish_reason: "stop" }],
      }),
    });
    vi.stubGlobal("fetch", fetchMock);
    const result = await invokeLLM({
      model: "claude-sonnet-4-6",
      messages: [{ role: "system", content: "Read these divination cards." }, { role: "user", content: "What does this mean?" }],
      maxTokens: 850,
    });
    expect(result.choices[0].message.content).toBe("The Sun marks clarity.");
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.groq.com/openai/v1/chat/completions");
    expect(options.headers.authorization).toBe("Bearer test-secret");
    expect(JSON.parse(options.body)).toMatchObject({
      model: "openai/gpt-oss-120b",
      max_completion_tokens: 850,
      messages: [{ role: "system", content: "Read these divination cards." }, { role: "user", content: "What does this mean?" }],
    });
  });

  it("reports missing AI configuration when no provider key is available", async () => {
    groqEnv.groqApiKey = "";
    await expect(invokeLLM({ messages: [{ role: "user", content: "Hello" }] })).rejects.toThrow("AI_NOT_CONFIGURED");
  });

  it("fails over to OpenRouter when Groq is rate limited without leaking provider bodies", async () => {
    groqEnv.openRouterApiKey = "openrouter-test-secret";
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ ok: false, status: 429, text: async () => "PRIVATE READING" })
      .mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({
        id: "chat-fallback", created: 0, model: "openai/gpt-oss-120b",
        choices: [{ index: 0, message: { role: "assistant", content: "I am still here." }, finish_reason: "stop" }],
      }) });
    vi.stubGlobal("fetch", fetchMock);
    const result = await invokeLLM({ messages: [{ role: "user", content: "Hello" }] });
    expect(result.choices[0].message.content).toBe("I am still here.");
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[1][0]).toBe("https://openrouter.ai/api/v1/chat/completions");
    expect(fetchMock.mock.calls[1][1].headers.authorization).toBe("Bearer openrouter-test-secret");
  });

  it("does not leak provider response bodies on rate limits when no fallback exists", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 429, text: async () => "PRIVATE READING" }));
    await expect(invokeLLM({ messages: [{ role: "user", content: "What does this mean?" }] })).rejects.toThrow("AI_ALL_PROVIDERS_FAILED");
  });
});
