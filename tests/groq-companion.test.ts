import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { groqEnv } = vi.hoisted(() => ({
  groqEnv: {
    groqApiKey: "test-secret",
    groqModel: "openai/gpt-oss-120b",
    aiPrimaryProvider: "groq",
    forgeApiKey: "",
    forgeApiUrl: "",
  },
}));
vi.mock("../server/_core/env", () => ({ ENV: groqEnv }));
import { invokeLLM } from "../server/_core/llm";

describe("Numinous Path Groq companion", () => {
  beforeEach(() => {
    groqEnv.groqApiKey = "test-secret";
    groqEnv.groqModel = "openai/gpt-oss-120b";
    groqEnv.aiPrimaryProvider = "groq";
    groqEnv.forgeApiKey = "";
    groqEnv.forgeApiUrl = "";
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

  it("fails clearly without a Groq API key rather than silently choosing another provider", async () => {
    groqEnv.groqApiKey = "";
    await expect(invokeLLM({ messages: [{ role: "user", content: "Hello" }] })).rejects.toThrow("GROQ_NOT_CONFIGURED");
  });

  it("does not leak provider response bodies on rate limits", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 429, text: async () => "PRIVATE READING" }));
    await expect(invokeLLM({ messages: [{ role: "user", content: "What does this mean?" }] })).rejects.toThrow("GROQ_RATE_LIMITED");
  });

  it("preserves required tool choice when several tools are available", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        id: "chat-tools", created: 0, model: "openai/gpt-oss-120b",
        choices: [{ index: 0, message: { role: "assistant", content: null, tool_calls: [{ id: "call-1", type: "function", function: { name: "lookup", arguments: "{}" } }] }, finish_reason: "tool_calls" }],
      }),
    });
    vi.stubGlobal("fetch", fetchMock);
    const result = await invokeLLM({
      messages: [{ role: "user", content: "Look this up." }],
      tools: [
        { type: "function", function: { name: "lookup", parameters: { type: "object" } } },
        { type: "function", function: { name: "calculate", parameters: { type: "object" } } },
      ],
      toolChoice: "required",
    });
    const payload = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(payload.tool_choice).toBe("required");
    expect(result.choices[0].message.tool_calls?.[0].function.name).toBe("lookup");
  });

  it("routes to the explicitly selected Forge provider even when a Groq key is present", async () => {
    groqEnv.aiPrimaryProvider = "forge";
    groqEnv.forgeApiKey = "forge-secret";
    groqEnv.forgeApiUrl = "https://forge.example";
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        id: "forge-1", created: 0, model: "forge-model",
        choices: [{ index: 0, message: { role: "assistant", content: "Forge response." }, finish_reason: "stop" }],
      }),
    });
    vi.stubGlobal("fetch", fetchMock);
    const result = await invokeLLM({ messages: [{ role: "user", content: "Hello" }] });
    expect(fetchMock.mock.calls[0][0]).toBe("https://forge.example/v1/chat/completions");
    expect(fetchMock.mock.calls[0][1].headers.authorization).toBe("Bearer forge-secret");
    expect(result.choices[0].message.content).toBe("Forge response.");
  });


  it("sends low reasoning effort and JSON mode when requested", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        id: "chat-json", created: 0, model: "openai/gpt-oss-120b",
        choices: [{ index: 0, message: { role: "assistant", content: '{"ok":true}' }, finish_reason: "stop" }],
      }),
    });
    vi.stubGlobal("fetch", fetchMock);
    await invokeLLM({
      messages: [{ role: "user", content: 'Return JSON: {"ok":true}' }],
      maxTokens: 3000,
      responseFormat: { type: "json_object" },
      reasoningEffort: "low",
    });
    const payload = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(payload.max_completion_tokens).toBe(3000);
    expect(payload.response_format).toEqual({ type: "json_object" });
    expect(payload.reasoning_effort).toBe("low");
    expect(payload.include_reasoning).toBe(false);
  });

});
