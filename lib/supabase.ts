import { getEnv } from "@/lib/env";
import { verifyAdminPassword } from "@/lib/admin-auth";

interface SupabaseConfig {
  url: string;
  serviceKey: string;
  anonKey?: string;
  analyticsTable: string;
  newsletterTable: string;
}

function getSupabaseConfig(): SupabaseConfig | null {
  const url = getEnv("SUPABASE_URL")?.replace(/\/+$/, "");
  const serviceKey =
    getEnv("SUPABASE_SERVICE_ROLE_KEY") || getEnv("SUPABASE_SECRET_KEY");
  const anonKey = getEnv("SUPABASE_ANON_KEY") || serviceKey;

  if (!url || !serviceKey) {
    return null;
  }

  return {
    url,
    serviceKey,
    anonKey,
    analyticsTable: getEnv("SUPABASE_ANALYTICS_TABLE") || "analytics_events",
    newsletterTable:
      getEnv("SUPABASE_NEWSLETTER_TABLE") || "newsletter_subscribers",
  };
}

export function getAdminUsersTableName(): string {
  return getEnv("SUPABASE_ADMIN_TABLE") || "admin_users";
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig() !== null;
}

export function isSupabaseAuthConfigured(): boolean {
  const url = getEnv("SUPABASE_URL")?.replace(/\/+$/, "");
  const key =
    getEnv("SUPABASE_ANON_KEY") ||
    getEnv("SUPABASE_SERVICE_ROLE_KEY") ||
    getEnv("SUPABASE_SECRET_KEY");
  return Boolean(url && key);
}

export function getSupabaseTableNames(): {
  analyticsTable: string;
  newsletterTable: string;
} {
  const cfg = getSupabaseConfig();
  return {
    analyticsTable: cfg?.analyticsTable ?? "analytics_events",
    newsletterTable: cfg?.newsletterTable ?? "newsletter_subscribers",
  };
}

async function supabaseFetch(
  path: string,
  init: RequestInit = {},
): Promise<Response | null> {
  const cfg = getSupabaseConfig();
  if (!cfg) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  try {
    return await fetch(`${cfg.url}${path}`, {
      ...init,
      signal: controller.signal,
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        apikey: cfg.serviceKey,
        Authorization: `Bearer ${cfg.serviceKey}`,
        ...(init.headers ?? {}),
      },
    });
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function insertSupabaseRow<T extends Record<string, unknown>>(
  table: string,
  data: T,
  options?: { onConflict?: string },
): Promise<(T & { id?: string }) | null> {
  const conflictQuery = options?.onConflict
    ? `?on_conflict=${encodeURIComponent(options.onConflict)}`
    : "";
  const prefer = options?.onConflict
    ? "resolution=merge-duplicates,return=representation"
    : "return=representation";

  const res = await supabaseFetch(
    `/rest/v1/${encodeURIComponent(table)}${conflictQuery}`,
    {
      method: "POST",
      headers: { Prefer: prefer },
      body: JSON.stringify(data),
    },
  );

  if (!res || !res.ok) {
    return null;
  }

  try {
    const json = (await res.json()) as Array<T & { id?: string }>;
    return Array.isArray(json) ? (json[0] ?? null) : null;
  } catch {
    return null;
  }
}

export async function selectSupabaseRows<T = Record<string, unknown>>(
  table: string,
  query: string,
): Promise<{ total: number; rows: T[] } | null> {
  const res = await supabaseFetch(
    `/rest/v1/${encodeURIComponent(table)}?${query}`,
    {
      method: "GET",
      headers: { Prefer: "count=exact" },
    },
  );

  if (!res || !res.ok) {
    return null;
  }

  try {
    const rows = (await res.json()) as T[];
    const contentRange = res.headers.get("content-range");
    let total = rows.length;
    if (contentRange) {
      const slashIdx = contentRange.lastIndexOf("/");
      if (slashIdx !== -1) {
        const parsedTotal = Number(contentRange.slice(slashIdx + 1));
        if (Number.isFinite(parsedTotal)) {
          total = parsedTotal;
        }
      }
    }
    return { total, rows };
  } catch {
    return null;
  }
}

export async function deleteAllSupabaseRows(table: string): Promise<boolean> {
  const res = await supabaseFetch(
    `/rest/v1/${encodeURIComponent(table)}?ts=gte.0`,
    {
      method: "DELETE",
    },
  );
  return Boolean(res && res.ok);
}

export async function authenticateWithSupabase(
  email: string,
  password: string,
): Promise<{ ok: boolean; status: number; userId?: string }> {
  const url = getEnv("SUPABASE_URL")?.replace(/\/+$/, "");
  const key =
    getEnv("SUPABASE_ANON_KEY") ||
    getEnv("SUPABASE_SERVICE_ROLE_KEY") ||
    getEnv("SUPABASE_SECRET_KEY");

  if (!url || !key) {
    return { ok: false, status: 503 };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch(`${url}/auth/v1/token?grant_type=password`, {
      method: "POST",
      signal: controller.signal,
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        apikey: key,
      },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      return { ok: false, status: res.status };
    }

    const data = (await res.json().catch(() => ({}))) as {
      user?: { id?: string };
    };
    return { ok: true, status: res.status, userId: data.user?.id };
  } catch {
    return { ok: false, status: 502 };
  } finally {
    clearTimeout(timer);
  }
}

export async function authenticateAdminTable(
  email: string,
  password: string,
): Promise<{ found: boolean; ok: boolean; email?: string }> {
  if (!isSupabaseConfigured()) {
    return { found: false, ok: false };
  }

  const table = getAdminUsersTableName();
  const normalizedEmail = email.trim().toLowerCase();
  const res = await selectSupabaseRows<{
    id?: string;
    email?: string;
    password_hash?: string;
  }>(
    table,
    `email=eq.${encodeURIComponent(normalizedEmail)}&select=id,email,password_hash&limit=1`,
  );

  if (!res || res.rows.length === 0) {
    return { found: false, ok: false };
  }

  const user = res.rows[0];
  if (!user.password_hash) {
    return { found: true, ok: false };
  }

  const valid = await verifyAdminPassword(password, user.password_hash);
  return {
    found: true,
    ok: valid,
    email: user.email || normalizedEmail,
  };
}
