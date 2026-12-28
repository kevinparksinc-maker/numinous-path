import { ENV } from "./env";

export type Role = "system" | "user" | "assistant" | "tool" | "function";

export type TextContent = {
  type: "text";
  text: string;
};

export type ImageContent = {
  type: "image_url";
  image_url: {
    url: string;
    detail?: "auto" | "low" | "high";
  };
};

export type FileContent = {
  type: "file_url";
  file_url: {
    url: string;
    mime_type?: "audio/mpeg" | "audio/wav" | "application/pdf" | "audio/mp4" | "video/mp4";
  };
};

export type MessageContent = string | TextContent | ImageContent | FileContent;

export type Message = {
  role: Role;
  content: MessageContent | MessageContent[];
  name?: string;
  tool_call_id?: string;
};

export type Tool = {
  type: "function";
  function: {
    name: string;
    description?: string;
    parameters?: Record<string, unknown>;
  };
};

export type ToolChoicePrimitive = "none" | "auto" | "required";
export type ToolChoiceByName = { name: string };
export type ToolChoiceExplicit = {
  type: "function";
  function: {
    name: string;
  };
};

export type ToolChoice = ToolChoicePrimitive | ToolChoiceByName | ToolChoiceExplicit;

export type InvokeParams = {
  messages: Message[];
  tools?: Tool[];
  toolChoice?: ToolChoice;
  tool_choice?: ToolChoice;
  maxTokens?: number;
  max_tokens?: number;
  outputSchema?: OutputSchema;
  output_schema?: OutputSchema;
  responseFormat?: ResponseFormat;
  response_format?: ResponseFormat;
  model?: string;
  thinking?: Record<string, unknown>;
  reasoning?: Record<string, unknown>;
};

export type ToolCall = {
  id: string;
  type: "function";
  function: {
    name: string;
    arguments: string;
  };
};

export type InvokeResult = {
  id: string;
  created: number;
  model: string;
  choices: Array<{
    index: number;
    message: {
      role: Role;
      content: string | Array<TextContent | ImageContent | FileContent>;
      tool_calls?: ToolCall[];
    };
    finish_reason: string | null;
  }>;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
};

export type JsonSchema = {
  name: string;
  schema: Record<string, unknown>;
  strict?: boolean;
};

export type OutputSchema = JsonSchema;

export type ResponseFormat =
  | { type: "text" }
  | { type: "json_object" }
  | { type: "json_schema"; json_schema: JsonSchema };

const ensureArray = (value: MessageContent | MessageContent[]): MessageContent[] =>
  Array.isArray(value) ? value : [value];

const normalizeContentPart = (part: MessageContent): TextContent | ImageContent | FileContent => {
  if (typeof part === "string") {
    return { type: "text", text: part };
  }

  if (part.type === "text") {
    return part;
  }

  if (part.type === "image_url") {
    return part;
  }

  if (part.type === "file_url") {
    return part;
  }

  throw new Error("Unsupported message content part");
};

const normalizeMessage = (message: Message) => {
  const { role, name, tool_call_id } = message;

  if (role === "tool" || role === "function") {
    const content = ensureArray(message.content)
      .map((part) => (typeof part === "string" ? part : JSON.stringify(part)))
      .join("\n");

    return {
      role,
      name,
      tool_call_id,
      content,
    };
  }

  const contentParts = ensureArray(message.content).map(normalizeContentPart);

  // If there's only text content, collapse to a single string for compatibility
  if (contentParts.length === 1 && contentParts[0].type === "text") {
    return {
      role,
      name,
      content: contentParts[0].text,
    };
  }

  return {
    role,
    name,
    content: contentParts,
  };
};

const normalizeToolChoice = (
  toolChoice: ToolChoice | undefined,
  tools: Tool[] | undefined,
): "none" | "auto" | ToolChoiceExplicit | undefined => {
  if (!toolChoice) return undefined;

  if (toolChoice === "none" || toolChoice === "auto") {
    return toolChoice;
  }

  if (toolChoice === "required") {
    if (!tools || tools.length === 0) {
      throw new Error("tool_choice 'required' was provided but no tools were configured");
    }

    if (tools.length > 1) {
      throw new Error(
        "tool_choice 'required' needs a single tool or specify the tool name explicitly",
      );
    }

    return {
      type: "function",
      function: { name: tools[0].function.name },
    };
  }

  if ("name" in toolChoice) {
    return {
      type: "function",
      function: { name: toolChoice.name },
    };
  }

  return toolChoice;
};

const resolveApiUrl = () =>
  ENV.forgeApiUrl && ENV.forgeApiUrl.trim().length > 0
    ? `${ENV.forgeApiUrl.replace(/\/$/, "")}/v1/chat/completions`
    : "https://forge.manus.im/v1/chat/completions";

const assertApiKey = () => {
  if (!ENV.forgeApiKey) {
    throw new Error("OPENAI_API_KEY is not configured");
  }
};

const normalizeResponseFormat = ({
  responseFormat,
  response_format,
  outputSchema,
  output_schema,
}: {
  responseFormat?: ResponseFormat;
  response_format?: ResponseFormat;
  outputSchema?: OutputSchema;
  output_schema?: OutputSchema;
}):
  | { type: "json_schema"; json_schema: JsonSchema }
  | { type: "text" }
  | { type: "json_object" }
  | undefined => {
  const explicitFormat = responseFormat || response_format;
  if (explicitFormat) {
    if (explicitFormat.type === "json_schema" && !explicitFormat.json_schema?.schema) {
      throw new Error("responseFormat json_schema requires a defined schema object");
    }
    return explicitFormat;
  }

  const schema = outputSchema || output_schema;
  if (!schema) return undefined;

  if (!schema.name || !schema.schema) {
    throw new Error("outputSchema requires both name and schema");
  }

  return {
    type: "json_schema",
    json_schema: {
      name: schema.name,
      schema: schema.schema,
      ...(typeof schema.strict === "boolean" ? { strict: schema.strict } : {}),
    },
  };
};

const RETRY_MAX_RETRIES = 4;
const RETRY_BASE_DELAY_MS = 500;
const RETRY_MAX_DELAY_MS = 30_000;

type FetchInit = NonNullable<Parameters<typeof fetch>[1]>;

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const parseRetryAfter = (value: string | null): number | undefined => {
  if (!value) return undefined;
  const seconds = Number(value);
  if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000);
  const at = Date.parse(value);
  return Number.isNaN(at) ? undefined : Math.max(0, at - Date.now());
};

// Equal-jitter exponential backoff. The cap/2 floor guarantees a minimum delay so a
// misbehaving caller loop slows down instead of hammering the upstream while it keeps
// returning errors.
const computeBackoffDelay = (attempt: number, retryAfterMs?: number): number => {
  const cap = Math.min(RETRY_BASE_DELAY_MS * 2 ** attempt, RETRY_MAX_DELAY_MS);
  const jittered = cap / 2 + Math.random() * (cap / 2);
  return Math.min(Math.max(jittered, retryAfterMs ?? 0), RETRY_MAX_DELAY_MS);
};

// Retries non-2xx responses and network errors with exponential backoff, then returns
// the final Response so callers keep their existing error handling.
const fetchWithBackoff = async (url: string, init: FetchInit): Promise<Response> => {
  let lastError: unknown;

  for (let attempt = 0; attempt <= RETRY_MAX_RETRIES; attempt++) {
    try {
      const response = await fetch(url, init);
      if (response.ok || attempt === RETRY_MAX_RETRIES) {
        return response;
      }

      const retryAfterMs = parseRetryAfter(response.headers.get("retry-after"));
      try {
        await response.body?.cancel();
      } catch {
        // Body already settled; nothing to clean up.
      }
      console.warn(
        `LLM request retry ${attempt + 1}/${RETRY_MAX_RETRIES} after status ${response.status}`,
      );
      await sleep(computeBackoffDelay(attempt, retryAfterMs));
    } catch (error) {
      lastError = error;
      if (attempt === RETRY_MAX_RETRIES) throw error;
      console.warn(
        `LLM request retry ${attempt + 1}/${RETRY_MAX_RETRIES} after network error`,
      );
      await sleep(computeBackoffDelay(attempt));
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("LLM request failed after exhausting retries");
};

// Numinous Path's AI companion uses Groq through the server only.
// No browser code should ever receive GROQ_API_KEY.
async function invokeGroq(params: InvokeParams): Promise<InvokeResult> {
  if (!ENV.groqApiKey) throw new Error("GROQ_NOT_CONFIGURED: Set GROQ_API_KEY in Render.");
  const payload: Record<string, unknown> = {
    model: ENV.groqModel,
    messages: params.messages.map(normalizeMessage),
    stream: false,
  };
  const tokenLimit = Math.min(params.max_tokens ?? params.maxTokens ?? 850, 4096);
  // Groq gpt-oss models use max_completion_tokens; match the successful startup probe.
  if (ENV.groqModel.toLowerCase().includes("gpt-oss")) payload.max_completion_tokens = tokenLimit;
  else payload.max_tokens = tokenLimit;
  if (params.tools?.length) {
    payload.tools = params.tools;
    const choice = normalizeToolChoice(params.toolChoice ?? params.tool_choice, params.tools);
    if (choice) payload.tool_choice = choice;
  }
  const format = normalizeResponseFormat(params);
  if (format) payload.response_format = format;

  // Limit request time and never retry a rate limit automatically: the free tier
  // should not be hammered by queued retries.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 60_000);
  let response: Response;
  try {
    response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${ENV.groqApiKey}`,
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
  } catch (error) {
    if (controller.signal.aborted) throw new Error("GROQ_TIMEOUT: The AI service did not respond in time.");
    throw new Error("GROQ_NETWORK_ERROR: Could not reach Groq.");
  } finally {
    clearTimeout(timer);
  }
  if (!response.ok) {
    // Log only the HTTP status and a sanitized provider code, never the response body.
    let providerCode = "unknown";
    try {
      const errorBody = (await response.json()) as { error?: { code?: unknown; type?: unknown } };
      const candidate = errorBody.error?.code ?? errorBody.error?.type;
      if (typeof candidate === "string" && /^[a-zA-Z0-9_.-]{1,100}$/.test(candidate)) {
        providerCode = candidate;
      }
    } catch {
      // Empty or non-JSON upstream response.
    }
    console.error("[Groq] HTTP request failed", { status: response.status, errorCode: providerCode });
    if (response.status === 429) throw new Error(`GROQ_RATE_LIMITED: status=${response.status} code=${providerCode}`);
    if (response.status === 401 || response.status === 403) throw new Error(`GROQ_AUTH_FAILED: status=${response.status} code=${providerCode}`);
    throw new Error(`GROQ_REQUEST_FAILED: status=${response.status} code=${providerCode}`);
  }
  const result = (await response.json()) as InvokeResult;
  const answer = result.choices?.[0]?.message?.content;
  if (typeof answer !== "string" || !answer.trim()) throw new Error("GROQ_EMPTY_RESPONSE: The companion received no text.");
  return result;
}

async function invokeOpenRouter(params: InvokeParams): Promise<InvokeResult> {
  if (!ENV.openRouterApiKey) throw new Error("OPENROUTER_NOT_CONFIGURED");
  const payload: Record<string, unknown> = {
    model: ENV.openRouterModel,
    messages: params.messages.map(normalizeMessage),
    max_tokens: Math.min(params.max_tokens ?? params.maxTokens ?? 850, 4096),
    stream: false,
  };
  if (params.tools?.length) {
    payload.tools = params.tools;
    const choice = normalizeToolChoice(params.toolChoice ?? params.tool_choice, params.tools);
    if (choice) payload.tool_choice = choice;
  }
  const format = normalizeResponseFormat(params);
  if (format) payload.response_format = format;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 60_000);
  let response: Response;
  try {
    response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${ENV.openRouterApiKey}`,
        "HTTP-Referer": "https://numinous-path.onrender.com",
        "X-Title": "Numinous Path",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
  } catch {
    if (controller.signal.aborted) throw new Error("OPENROUTER_TIMEOUT");
    throw new Error("OPENROUTER_NETWORK_ERROR");
  } finally {
    clearTimeout(timer);
  }
  if (!response.ok) {
    if (response.status === 429) throw new Error("OPENROUTER_RATE_LIMITED");
    if (response.status === 401 || response.status === 403) throw new Error("OPENROUTER_AUTH_FAILED");
    throw new Error(`OPENROUTER_HTTP_${response.status}`);
  }
  const result = await response.json() as InvokeResult;
  const answer = result.choices?.[0]?.message?.content;
  if (typeof answer !== "string" || !answer.trim()) throw new Error("OPENROUTER_EMPTY_RESPONSE");
  return result;
}

async function invokeForge(params: InvokeParams): Promise<InvokeResult> {
  if (!ENV.forgeApiKey) throw new Error("FORGE_NOT_CONFIGURED");
  const payload: Record<string, unknown> = {
    messages: params.messages.map(normalizeMessage),
    model: ENV.forgeModel || params.model || "claude-sonnet-4-6",
  };
  if (params.tools?.length) payload.tools = params.tools;
  const choice = normalizeToolChoice(params.toolChoice ?? params.tool_choice, params.tools);
  if (choice) payload.tool_choice = choice;
  const maxTokens = params.max_tokens ?? params.maxTokens;
  if (typeof maxTokens === "number") payload.max_tokens = maxTokens;
  const format = normalizeResponseFormat(params);
  if (format) payload.response_format = format;
  const response = await fetchWithBackoff(resolveApiUrl(), {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${ENV.forgeApiKey}`,
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    if (response.status === 429) throw new Error("FORGE_RATE_LIMITED");
    if (response.status === 401 || response.status === 403) throw new Error("FORGE_AUTH_FAILED");
    throw new Error(`FORGE_HTTP_${response.status}`);
  }
  const result = await response.json() as InvokeResult;
  const answer = result.choices?.[0]?.message?.content;
  if (typeof answer !== "string" || !answer.trim()) throw new Error("FORGE_EMPTY_RESPONSE");
  return result;
}

/**
 * Provider failover is server-side only. The configured primary is attempted first,
 * then every other configured provider. Credentials and upstream response bodies
 * are never included in logs or errors returned to the client.
 */
export async function invokeLLM(params: InvokeParams): Promise<InvokeResult> {
  const available = {
    groq: Boolean(ENV.groqApiKey),
    openrouter: Boolean(ENV.openRouterApiKey),
    forge: Boolean(ENV.forgeApiKey),
  };
  const preferred = ENV.aiPrimaryProvider;
  const order = [preferred, "groq", "openrouter", "forge"]
    .filter((name, index, all): name is "groq" | "openrouter" | "forge" =>
      (name === "groq" || name === "openrouter" || name === "forge") &&
      all.indexOf(name) === index && available[name as keyof typeof available],
    );
  if (order.length === 0) {
    throw new Error("AI_NOT_CONFIGURED: Add GROQ_API_KEY, OPENROUTER_API_KEY, or BUILT_IN_FORGE_API_KEY.");
  }

  const failures: string[] = [];
  for (const provider of order) {
    try {
      if (provider === "groq") return await invokeGroq(params);
      if (provider === "openrouter") return await invokeOpenRouter(params);
      return await invokeForge(params);
    } catch (error) {
      const detail = error instanceof Error ? error.message : "UNKNOWN_ERROR";
      const safeCode = detail.split(":")[0].replace(/[^A-Z0-9_]/gi, "").slice(0, 64) || "UNKNOWN_ERROR";
      failures.push(`${provider}=${safeCode}`);
      console.warn(`[LLM] ${provider} failed (${safeCode}); trying next configured provider.`);
    }
  }
  throw new Error(`AI_ALL_PROVIDERS_FAILED: ${failures.join("; ")}`);
}

export type ModelInfo = {
  id: string;
  object: string;
  created: number;
  owned_by: string;
};

export type ModelsResponse = {
  object: string;
  data: ModelInfo[];
};

export async function listLLMModels(): Promise<ModelsResponse> {
  assertApiKey();

  const url =
    ENV.forgeApiUrl && ENV.forgeApiUrl.trim().length > 0
      ? `${ENV.forgeApiUrl.replace(/\/$/, "")}/v1/models`
      : "https://forge.manus.im/v1/models";

  const response = await fetchWithBackoff(url, {
    headers: { authorization: `Bearer ${ENV.forgeApiKey}` },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `List LLM models failed: ${response.status} ${response.statusText} – ${errorText}`,
    );
  }

  return (await response.json()) as ModelsResponse;
}
