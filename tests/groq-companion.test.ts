import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { providerEnv } = vi.hoisted(() => ({
  providerEnv: {
    geminiApiKey: "gemini-test-secret",
    geminiModel: "gemini-2.5-flash",
    groqApiKey: "groq-one-secret",
    groqModel: "openai/gpt-oss-120b",
    groqApiKey2: "groq-two-secret",
    groqModel2: "openai/gpt-oss-120b",
    openRouterApiKey: "openrouter-test-secret",
    openRouterModel: "openai/gpt-oss-120b",
    aiPrimaryProvider: "gemini",
    forgeApiKey: "",
    forgeApiUrl: "",
  },
}));
vi.mock("../server/_core/env", () => ({ ENV: providerEnv }));
import { invokeLLM } from "../server/_core/llm";

const success = (content = "A complete interpretation.") => ({
  ok: true,
  status: 200,
  json: async () => ({
    id: "chat-test",
    created: 0,
    model: "test-model",
    choices: [{ index: 0, message: { role: "assistant", content }, finish_reason: "stop" }],
  }),
});
const failure = (status: number, code = "provider_error") => ({
  ok: false,
  status,
  json: async () => ({ error: { code } }),
});

describe("Numinous Path AI provider failover", () => {
  beforeEach(() => {
    providerEnv.geminiApiKey = "gemini-test-secret";
    providerEnv.groqApiKey = "groq-one-secret";
    providerEnv.groqApiKey2 = "groq-two-secret";
    providerEnv.openRouterApiKey = "openrouter-test-secret";
    providerEnv.aiPrimaryProvider = "gemini";
  });
  afterEach(() => vi.unstubAllGlobals());

  it("uses Gemini first with the configured model and secure server-side key", async () => {
    const fetchMock = vi.fn().mockResolvedValue(success("Gemini response."));
    vi.stubGlobal("fetch", fetchMock);

    const result = await invokeLLM({
      messages: [
        { role: "system", content: "Read these divination cards." },
        { role: "user", content: "What does this mean?" },
      ],
      maxTokens: 1200,
    });

    expect(result.choices[0].message.content).toBe("Gemini response.");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe("https://generativelanguage.googleapis.com/v1beta/openai/chat/completions");
    expect(options.headers.authorization).toBe("Bearer gemini-test-secret");
    expect(JSON.parse(options.body)).toMatchObject({
      model: "gemini-2.5-flash",
      max_tokens: 1200,
      messages: [
        { role: "system", content: "Read these divination cards." },
        { role: "user", content: "What does this mean?" },
      ],
    });
  });

  it("falls through Gemini, Groq key 1, and into Groq key 2 in the required order", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(failure(503, "overloaded"))
      .mockResolvedValueOnce(failure(429, "rate_limit_exceeded"))
      .mockResolvedValueOnce(success("Groq key two response."));
    vi.stubGlobal("fetch", fetchMock);

    const result = await invokeLLM({ messages: [{ role: "user", content: "Interpret this spread." }] });

    expect(result.choices[0].message.content).toBe("Groq key two response.");
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock.mock.calls[0][0]).toContain("generativelanguage.googleapis.com");
    expect(fetchMock.mock.calls[1][1].headers.authorization).toBe("Bearer groq-one-secret");
    expect(fetchMock.mock.calls[2][1].headers.authorization).toBe("Bearer groq-two-secret");
  });

  it("uses OpenRouter after Gemini and both Groq keys fail", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(failure(503))
      .mockResolvedValueOnce(failure(429))
      .mockResolvedValueOnce(failure(429))
      .mockResolvedValueOnce(success("OpenRouter response."));
    vi.stubGlobal("fetch", fetchMock);

    const result = await invokeLLM({ messages: [{ role: "user", content: "Interpret this spread." }] });

    expect(result.choices[0].message.content).toBe("OpenRouter response.");
    expect(fetchMock).toHaveBeenCalledTimes(4);
    expect(fetchMock.mock.calls[3][0]).toBe("https://openrouter.ai/api/v1/chat/completions");
    expect(fetchMock.mock.calls[3][1].headers.authorization).toBe("Bearer openrouter-test-secret");
  });

  it("skips providers without credentials and reports missing configuration", async () => {
    providerEnv.geminiApiKey = "";
    providerEnv.groqApiKey = "";
    providerEnv.groqApiKey2 = "";
    providerEnv.openRouterApiKey = "";
    await expect(invokeLLM({ messages: [{ role: "user", content: "Hello" }] }))
      .rejects.toThrow("AI_NOT_CONFIGURED");
  });

  it("continues to the next provider when a successful HTTP response contains no text", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(success(""))
      .mockResolvedValueOnce(success("Groq fallback response."));
    vi.stubGlobal("fetch", fetchMock);

    const result = await invokeLLM({ messages: [{ role: "user", content: "Hello" }] });

    expect(result.choices[0].message.content).toBe("Groq fallback response.");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("does not expose upstream response bodies when every provider fails", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValue(failure(429, "rate_limit_exceeded"));
    vi.stubGlobal("fetch", fetchMock);

    await expect(invokeLLM({ messages: [{ role: "user", content: "PRIVATE READING" }] }))
      .rejects.toThrow("AI_ALL_PROVIDERS_FAILED");
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });
});
