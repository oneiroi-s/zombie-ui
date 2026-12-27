/**
 * Read a server runtime environment variable from `process.env` or
 * Cloudflare Workers' `@opennextjs/cloudflare` context (`__cloudflare-context__`).
 */
export function getEnv(name: string): string | undefined {
  const fromProcess = process.env[name];
  if (typeof fromProcess === "string" && fromProcess.trim().length > 0) {
    return fromProcess.trim();
  }

  const symbols = [
    Symbol.for("__cloudflare-context__"),
    Symbol.for("__cloudflare-request-context__"),
  ];

  for (const sym of symbols) {
    try {
      const cfCtx = (
        globalThis as unknown as Record<
          symbol,
          { env?: Record<string, unknown> } | undefined
        >
      )[sym];
      const cfVal = cfCtx?.env?.[name];
      if (typeof cfVal === "string" && cfVal.trim().length > 0) {
        return cfVal.trim();
      }
    } catch {
      // Ignore if context is unavailable
    }
  }

  return undefined;
}
