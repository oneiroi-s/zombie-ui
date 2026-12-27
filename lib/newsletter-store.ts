import {
  clearAppwriteCollection,
  createAppwriteDocument,
  getNewsletterCollectionId,
  listAppwriteDocuments,
} from "@/lib/appwrite";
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
  storage: "appwrite" | "memory";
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

  const collectionId = getNewsletterCollectionId();
  if (collectionId) {
    const rowId = await emailToRowId(email);
    const baseData = {
      email,
      sourcePath,
      ...(role ? { role } : {}),
      ...(note ? { note } : {}),
    };
    let created = await createAppwriteDocument(
      collectionId,
      { ...baseData, ts },
      rowId,
    );
    // Support Appwrite TablesDB where `ts` column was created as text/string
    if (!created) {
      created = await createAppwriteDocument(
        collectionId,
        { ...baseData, ts: String(ts) },
        rowId,
      );
    }
    if (created?.$id) {
      subscriber.id = created.$id;
      return { subscriber, storage: "appwrite" };
    }
    return { subscriber, storage: "appwrite" };
  }

  return { subscriber, storage: "memory" };
}

export interface NewsletterSummary {
  storage: "appwrite" | "memory";
  configured: boolean;
  totalSubscribers: number;
  subscribers: NewsletterSubscriber[];
}

export async function getNewsletterSummary(): Promise<NewsletterSummary> {
  const collectionId = getNewsletterCollectionId();
  const configured = Boolean(collectionId);

  if (collectionId) {
    const res = await listAppwriteDocuments(collectionId, [
      JSON.stringify({ method: "orderDesc", attribute: "$createdAt" }),
      JSON.stringify({ method: "limit", values: [100] }),
    ]);

    if (res) {
      const subscribers: NewsletterSubscriber[] = res.documents
        .filter((doc) => typeof doc.email === "string" && doc.email.trim())
        .map((doc) => ({
          id: doc.$id,
          email: String(doc.email),
          role:
            typeof doc.role === "string" && doc.role ? doc.role : undefined,
          note:
            typeof doc.note === "string" && doc.note ? doc.note : undefined,
          sourcePath: String(doc.sourcePath ?? "/"),
          ts:
            typeof doc.ts === "number"
              ? doc.ts
              : Number(doc.ts) || Date.parse(doc.$createdAt) || Date.now(),
        }));

      return {
        storage: "appwrite",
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

  const collectionId = getNewsletterCollectionId();
  if (collectionId) {
    const deletedFromDb = await clearAppwriteCollection(collectionId);
    return { deletedFromDb };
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
