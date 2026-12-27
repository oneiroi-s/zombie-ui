import {
  deleteAllSupabaseRows,
  getSupabaseTableNames,
  insertSupabaseRow,
  isSupabaseConfigured,
  selectSupabaseRows,
} from "@/lib/supabase";
import { getEnv } from "@/lib/env";

export interface NewsletterSubscriber {
  id: string;
  email: string;
  role?: string;
  note?: string;
  sourcePath: string;
  ts: number;
}

const MAX_SUBSCRIBERS = 500;

declare global {
  // eslint-disable-next-line no-var
  var __zombieuiNewsletterStore: NewsletterSubscriber[] | undefined;
}

function getMemoryStore(): NewsletterSubscriber[] {
  if (!globalThis.__zombieuiNewsletterStore) {
    globalThis.__zombieuiNewsletterStore = [];
  }
  return globalThis.__zombieuiNewsletterStore;
}

async function emailToRowId(email: string): Promise<string> {
  const bytes = new TextEncoder().encode(email);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  const hex = Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .slice(0, 30);
  return `sub_${hex}`;
}

export async function subscribeNewsletter(input: {
  email: string;
  role?: string;
  note?: string;
  sourcePath?: string;
}): Promise<{
  subscriber: NewsletterSubscriber;
  storage: "supabase" | "memory";
}> {
  const email = input.email.trim().toLowerCase().slice(0, 160);
  const role = input.role ? input.role.trim().slice(0, 40) : undefined;
  const note = input.note ? input.note.trim().slice(0, 500) : undefined;
  const sourcePath = (input.sourcePath || "/").slice(0, 160);
  const ts = Date.now();

  const subscriber: NewsletterSubscriber = {
    id: `${ts.toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    email,
    role,
    note,
    sourcePath,
    ts,
  };

  const store = getMemoryStore();
  if (!store.some((item) => item.email === email)) {
    store.unshift(subscriber);
    if (store.length > MAX_SUBSCRIBERS) {
      store.length = MAX_SUBSCRIBERS;
    }
  }

  if (isSupabaseConfigured()) {
    const { newsletterTable } = getSupabaseTableNames();
    const created = await insertSupabaseRow(
      newsletterTable,
      {
        email,
        source_path: sourcePath,
        ts,
        ...(role ? { role } : {}),
        ...(note ? { note } : {}),
      },
      { onConflict: "email" },
    );
    if (created?.id) {
      subscriber.id = String(created.id);
    }
    return { subscriber, storage: "supabase" };
  }

  return { subscriber, storage: "memory" };
}

export interface NewsletterSummary {
  storage: "supabase" | "memory";
  configured: boolean;
  totalSubscribers: number;
  subscribers: NewsletterSubscriber[];
}

export async function getNewsletterSummary(): Promise<NewsletterSummary> {
  const configured = isSupabaseConfigured();

  if (configured) {
    const { newsletterTable } = getSupabaseTableNames();
    const res = await selectSupabaseRows<{
      id?: string;
      email?: string;
      role?: string | null;
      note?: string | null;
      source_path?: string;
      ts?: number | string;
    }>(newsletterTable, "select=*&order=ts.desc&limit=100");

    if (res) {
      const subscribers: NewsletterSubscriber[] = res.rows
        .filter((row) => typeof row.email === "string" && row.email.trim())
        .map((row, idx) => ({
          id: String(row.id ?? `sb-sub-${idx}`),
          email: String(row.email),
          role: typeof row.role === "string" && row.role ? row.role : undefined,
          note: typeof row.note === "string" && row.note ? row.note : undefined,
          sourcePath: String(row.source_path ?? "/"),
          ts: Number(row.ts) || Date.now(),
        }));

      return {
        storage: "supabase",
        configured,
        totalSubscribers: res.total,
        subscribers,
      };
    }
  }

  const mem = getMemoryStore();
  return {
    storage: "memory",
    configured,
    totalSubscribers: mem.length,
    subscribers: mem.slice(0, 100),
  };
}

export async function clearNewsletterData(): Promise<{ deletedFromDb: number }> {
  const store = getMemoryStore();
  store.length = 0;

  if (isSupabaseConfigured()) {
    const { newsletterTable } = getSupabaseTableNames();
    const ok = await deleteAllSupabaseRows(newsletterTable);
    return { deletedFromDb: ok ? 1 : 0 };
  }

  return { deletedFromDb: 0 };
}

export interface NewsletterPopupConfig {
  enabled: boolean;
  delayMs: number;
  cooldownHours: number;
  title: string;
  subtitle: string;
}

declare global {
  // eslint-disable-next-line no-var
  var __zombieuiNewsletterConfig: NewsletterPopupConfig | undefined;
}

function getDefaultPopupConfig(): NewsletterPopupConfig {
  const envEnabled = getEnv("NEWSLETTER_POPUP_ENABLED")?.toLowerCase();
  const enabled = envEnabled === "false" || envEnabled === "0" ? false : true;

  const rawDelay = Number(getEnv("NEWSLETTER_POPUP_DELAY_MS"));
  const delayMs =
    Number.isFinite(rawDelay) && rawDelay >= 0 && rawDelay <= 60000
      ? Math.round(rawDelay)
      : 4000;

  const rawCooldown = Number(getEnv("NEWSLETTER_POPUP_COOLDOWN_HOURS"));
  const cooldownHours =
    Number.isFinite(rawCooldown) && rawCooldown >= 0 && rawCooldown <= 720
      ? Math.round(rawCooldown)
      : 24;

  return {
    enabled,
    delayMs,
    cooldownHours,
    title: "Get new interactive UI components",
    subtitle:
      "New React TSX shaders, Figma Make exports, and design engineering notes—zero spam.",
  };
}

export function getNewsletterPopupConfig(): NewsletterPopupConfig {
  if (!globalThis.__zombieuiNewsletterConfig) {
    globalThis.__zombieuiNewsletterConfig = getDefaultPopupConfig();
  }
  return globalThis.__zombieuiNewsletterConfig;
}

export function updateNewsletterPopupConfig(
  patch: Partial<NewsletterPopupConfig>,
): NewsletterPopupConfig {
  const current = getNewsletterPopupConfig();
  const next: NewsletterPopupConfig = {
    enabled:
      typeof patch.enabled === "boolean" ? patch.enabled : current.enabled,
    delayMs:
      typeof patch.delayMs === "number" &&
      Number.isFinite(patch.delayMs) &&
      patch.delayMs >= 0 &&
      patch.delayMs <= 60000
        ? Math.round(patch.delayMs)
        : current.delayMs,
    cooldownHours:
      typeof patch.cooldownHours === "number" &&
      Number.isFinite(patch.cooldownHours) &&
      patch.cooldownHours >= 0 &&
      patch.cooldownHours <= 720
        ? Math.round(patch.cooldownHours)
        : current.cooldownHours,
    title:
      typeof patch.title === "string" && patch.title.trim()
        ? patch.title.trim().slice(0, 120)
        : current.title,
    subtitle:
      typeof patch.subtitle === "string" && patch.subtitle.trim()
        ? patch.subtitle.trim().slice(0, 240)
        : current.subtitle,
  };
  globalThis.__zombieuiNewsletterConfig = next;
  return next;
}
