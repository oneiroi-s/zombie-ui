import {
  clearAppwriteCollection,
  createAppwriteDocument,
  getAnalyticsCollectionId,
  isAppwriteConfigured,
  listAppwriteDocuments,
} from "@/lib/appwrite";

export interface AnalyticsRecord {
  id: string;
  event: string;
  path: string;
  label?: string;
  component?: string;
  ts: number;
}

const MAX_RECORDS = 500;

declare global {
  var __zuiAnalyticsStore: AnalyticsRecord[] | undefined;
}

function getStore(): AnalyticsRecord[] {
  if (!globalThis.__zuiAnalyticsStore) {
    globalThis.__zuiAnalyticsStore = [];
  }
  return globalThis.__zuiAnalyticsStore;
}

export async function recordAnalyticsEvent(input: {
  event: string;
  path?: string;
  label?: string;
  component?: string;
}): Promise<AnalyticsRecord> {
  const store = getStore();
  const record: AnalyticsRecord = {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    event: input.event.slice(0, 64),
    path: (input.path || "/").slice(0, 160),
    label: input.label ? input.label.slice(0, 80) : undefined,
    component: input.component ? input.component.slice(0, 80) : undefined,
    ts: Date.now(),
  };
  store.unshift(record);
  if (store.length > MAX_RECORDS) {
    store.length = MAX_RECORDS;
  }

  const collectionId = getAnalyticsCollectionId();
  if (collectionId && isAppwriteConfigured()) {
    const created = await createAppwriteDocument(collectionId, {
      event: record.event,
      path: record.path,
      ts: record.ts,
      ...(record.label ? { label: record.label } : {}),
      ...(record.component ? { component: record.component } : {}),
    });
    if (created?.$id) {
      record.id = created.$id;
    }
  }

  return record;
}

export interface ComponentCluster {
  slug: string;
  name: string;
  path: string;
  views: number;
  clicks: number;
  total: number;
  actions: Array<{ name: string; count: number }>;
}

const CATALOG_COMPONENTS = [
  {
    slug: "card-reveal",
    name: "Card Reveal",
    path: "/playground/card-reveal",
  },
  {
    slug: "silk-designs-card",
    name: "Silk Designs Card",
    path: "/playground/silk-designs-card",
  },
  {
    slug: "growth-poster",
    name: "Growth Poster",
    path: "/playground/growth-poster",
  },
  {
    slug: "paper-burn",
    name: "Paper Burn",
    path: "/playground/paper-burn",
  },
  {
    slug: "pixel-prompt-button",
    name: "Pixel Prompt Button",
    path: "/playground/pixel-prompt-button",
  },
  {
    slug: "heat-distortion",
    name: "Heat Distortion",
    path: "/playground/heat-distortion",
  },
] as const;

function summarizeRecords(
  records: AnalyticsRecord[],
  storage: "appwrite" | "memory",
  totalCount?: number,
) {
  let pageViews = 0;
  let buttonClicks = 0;
  let adminLogins = 0;
  let adminLoginFailures = 0;

  const eventCounts = new Map<string, number>();
  const pathCounts = new Map<string, number>();
  const componentCounts = new Map<string, number>();
  const clusterMap = new Map<
    string,
    { views: number; clicks: number; actions: Map<string, number> }
  >();
  for (const c of CATALOG_COMPONENTS) {
    clusterMap.set(c.slug, { views: 0, clicks: 0, actions: new Map() });
  }

  for (const r of records) {
    eventCounts.set(r.event, (eventCounts.get(r.event) ?? 0) + 1);
    pathCounts.set(r.path, (pathCounts.get(r.path) ?? 0) + 1);
    if (r.component) {
      componentCounts.set(r.component, (componentCounts.get(r.component) ?? 0) + 1);
    }

    const matchedComp = CATALOG_COMPONENTS.find(
      (c) => r.path === c.path || (r.component && r.component.includes(c.slug)),
    );
    if (matchedComp) {
      const bucket = clusterMap.get(matchedComp.slug)!;
      if (r.event === "page_view") {
        bucket.views++;
      } else {
        bucket.clicks++;
        const actionKey = r.label ? `${r.event} (${r.label})` : r.event;
        bucket.actions.set(actionKey, (bucket.actions.get(actionKey) ?? 0) + 1);
      }
    }

    if (r.event === "page_view") pageViews++;
    else if (r.event === "admin_login_success") adminLogins++;
    else if (r.event === "admin_login_failed") adminLoginFailures++;
    else buttonClicks++;
  }

  const toSorted = (m: Map<string, number>, limit = 10) =>
    Array.from(m.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, limit);

  const componentClusters: ComponentCluster[] = CATALOG_COMPONENTS.map((c) => {
    const bucket = clusterMap.get(c.slug)!;
    return {
      slug: c.slug,
      name: c.name,
      path: c.path,
      views: bucket.views,
      clicks: bucket.clicks,
      total: bucket.views + bucket.clicks,
      actions: toSorted(bucket.actions, 6),
    };
  }).sort((a, b) => b.total - a.total);

  return {
    storage,
    totalEvents: typeof totalCount === "number" ? totalCount : records.length,
    pageViews,
    buttonClicks,
    adminLogins,
    adminLoginFailures,
    topEvents: toSorted(eventCounts, 10),
    topPaths: toSorted(pathCounts, 10),
    topComponents: toSorted(componentCounts, 10),
    componentClusters,
    recentEvents: records.slice(0, 50),
  };
}

export async function getAnalyticsSummary() {
  const collectionId = getAnalyticsCollectionId();
  if (collectionId && isAppwriteConfigured()) {
    const res = await listAppwriteDocuments(collectionId, [
      JSON.stringify({ method: "orderDesc", attribute: "$createdAt" }),
      JSON.stringify({ method: "limit", values: [250] }),
    ]);

    if (res) {
      const records: AnalyticsRecord[] = res.documents.map((doc) => ({
        id: doc.$id,
        event: String(doc.event ?? "unknown"),
        path: String(doc.path ?? "/"),
        label: typeof doc.label === "string" && doc.label ? doc.label : undefined,
        component:
          typeof doc.component === "string" && doc.component
            ? doc.component
            : undefined,
        ts:
          typeof doc.ts === "number"
            ? doc.ts
            : Date.parse(doc.$createdAt) || Date.now(),
      }));
      return summarizeRecords(records, "appwrite", res.total);
    }
  }

  return summarizeRecords(getStore(), "memory");
}

export async function clearAnalyticsData(): Promise<{ deletedFromDb: number }> {
  const store = getStore();
  store.length = 0;

  const collectionId = getAnalyticsCollectionId();
  if (collectionId && isAppwriteConfigured()) {
    const deletedFromDb = await clearAppwriteCollection(collectionId);
    return { deletedFromDb };
  }

  return { deletedFromDb: 0 };
}
