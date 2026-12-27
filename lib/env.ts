/**
 * Read a server runtime environment variable from `process.env` or
 * Cloudflare Workers' `@opennextjs/cloudflare` context (`__cloudflare-context__`).
 */
export function getEnv(name: string): string | undefined {
  const fromProcess = process.env[name];
  if (typeof fromProcess === "string" && fromProcess.trim().length > 0) {
    return fromProcess.trim();
  }

  try {
    const cfCtx = (
      globalThis as unknown as Record<
        symbol,
        { env?: Record<string, unknown> } | undefined
      >
    )[Symbol.for("__cloudflare-context__")];
    const cfVal = cfCtx?.env?.[name];
    if (typeof cfVal === "string" && cfVal.trim().length > 0) {
      return cfVal.trim();
    }
  } catch {
    // Not running inside Cloudflare Workers
  }

  return undefined;
}
