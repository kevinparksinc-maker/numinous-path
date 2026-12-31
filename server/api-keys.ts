export type ApiKey = { name: string; value: string };
export type ProviderName = "GEMINI" | "GROQ";
export type ProviderFailureReason =
  | "auth"
  | "rate_limit"
  | "timeout"
  | "network"
  | "server"
  | "request"
  | "input_too_large"
  | "empty"
  | "not_configured";

export class ApiProviderError extends Error {
  constructor(
    readonly provider: ProviderName,
    readonly reason: ProviderFailureReason,
    readonly status?: number,
  ) {
    super(provider + "_" + reason.toUpperCase() + (status ? ": status=" + status : ""));
    this.name = "ApiProviderError";
  }
}

/** Returns the unnumbered key first, then numbered keys in numeric order. */
export function apiKeys(prefix: ProviderName): ApiKey[] {
  const pattern = new RegExp("^" + prefix + "_API_KEY(?:_?(\\d+))?$");
  const found = Object.entries(process.env)
    .flatMap(([name, raw]) => {
      const match = pattern.exec(name);
      const value = raw?.trim();
      return match && value ? [{ name, value, order: match[1] ? Number(match[1]) : 0 }] : [];
    })
    .sort((a, b) => a.order - b.order);
  const seen = new Set<string>();
  return found.flatMap(({ name, value }) => {
    if (seen.has(value)) return [];
    seen.add(value);
    return [{ name, value }];
  });
}
