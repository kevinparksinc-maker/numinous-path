import { afterEach, describe, expect, it, vi } from "vitest";
import { apiKeys } from "../server/api-keys";
import { invokeGemini } from "../server/gemini";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("API key discovery", () => {
  it("finds numbered keys in numeric order with the unnumbered key first", () => {
    vi.stubEnv("GROQ_API_KEY3", "c");
    vi.stubEnv("GROQ_API_KEY", "a");
    vi.stubEnv("GROQ_API_KEY2", "b");
    vi.stubEnv("GROQ_API_KEY_4", "d");
    expect(apiKeys("GROQ").map((key) => key.value)).toEqual(["a", "b", "c", "d"]);
  });

  it("deduplicates repeated key values without changing their first position", () => {
    vi.stubEnv("GEMINI_API_KEY", "same");
    vi.stubEnv("GEMINI_API_KEY2", "same");
    vi.stubEnv("GEMINI_API_KEY3", "other");
    expect(apiKeys("GEMINI").map((key) => key.value)).toEqual(["same", "other"]);
  });
});

describe("Gemini failover", () => {
  it("moves to the next Gemini key on a rate limit", async () => {
    vi.stubEnv("GEMINI_API_KEY", "first");
    vi.stubEnv("GEMINI_API_KEY2", "second");
    const fetchMock = vi.fn(async (_url: string, init: RequestInit) =>
      String((init.headers as Record<string, string>).authorization).endsWith("first")
        ? new Response("limit", { status: 429 })
        : Response.json({ choices: [{ message: { content: "ok" } }] }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(invokeGemini([{ role: "user", content: "hi" }])).resolves.toBe("ok");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("moves to the next model after a server error", async () => {
    vi.stubEnv("GEMINI_API_KEY", "first");
    vi.stubEnv("GEMINI_MODEL", "test-primary");
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response("unavailable", { status: 503 }))
      .mockResolvedValueOnce(Response.json({ choices: [{ message: { content: "recovered" } }] }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(invokeGemini([{ role: "user", content: "hi" }])).resolves.toBe("recovered");
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const firstCall = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    const secondCall = fetchMock.mock.calls[1] as unknown as [string, RequestInit];
    expect(String(firstCall[1]?.body)).toContain("test-primary");
    expect(String(secondCall[1]?.body)).toContain("gemini-3.5-flash-lite");
  });

  it("moves to the next model after a timeout", async () => {
    vi.stubEnv("GEMINI_API_KEY", "first");
    vi.stubEnv("GEMINI_MODEL", "test-primary");
    const timeout = Object.assign(new Error("timeout"), { name: "TimeoutError" });
    const fetchMock = vi.fn()
      .mockRejectedValueOnce(timeout)
      .mockResolvedValueOnce(Response.json({ choices: [{ message: { content: "recovered" } }] }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(invokeGemini([{ role: "user", content: "hi" }])).resolves.toBe("recovered");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("returns a clear configuration error when no Gemini key exists", async () => {
    await expect(invokeGemini([{ role: "user", content: "hi" }])).rejects.toThrow("GEMINI_NOT_CONFIGURED");
  });
});
