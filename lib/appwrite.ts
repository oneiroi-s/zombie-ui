interface AppwriteConfig {
  endpoint: string;
  projectId: string;
  apiKey: string;
  databaseId: string;
  analyticsCollectionId?: string;
  newsletterCollectionId?: string;
}

export interface AppwriteDocument<T = Record<string, unknown>> {
  $id: string;
  $createdAt: string;
  $updatedAt: string;
  [key: string]: unknown;
}

function getAppwriteConfig(): AppwriteConfig | null {
  const endpoint = process.env.APPWRITE_ENDPOINT?.trim().replace(/\/+$/, "");
  const projectId = process.env.APPWRITE_PROJECT_ID?.trim();
  const apiKey = process.env.APPWRITE_API_KEY?.trim();
  const databaseId = process.env.APPWRITE_DATABASE_ID?.trim();
  const analyticsCollectionId =
    process.env.APPWRITE_ANALYTICS_COLLECTION_ID?.trim() || undefined;
  const newsletterCollectionId =
    process.env.APPWRITE_NEWSLETTER_COLLECTION_ID?.trim() || undefined;

  if (!endpoint || !projectId || !apiKey || !databaseId) {
    return null;
  }

  return {
    endpoint,
    projectId,
    apiKey,
    databaseId,
    analyticsCollectionId,
    newsletterCollectionId,
  };
}

export function isAppwriteConfigured(): boolean {
  const cfg = getAppwriteConfig();
  return Boolean(cfg && cfg.analyticsCollectionId);
}

export function getAnalyticsCollectionId(): string | null {
  return getAppwriteConfig()?.analyticsCollectionId ?? null;
}

export function getNewsletterCollectionId(): string | null {
  return getAppwriteConfig()?.newsletterCollectionId ?? null;
}

async function appwriteFetch(
  path: string,
  init: RequestInit = {},
): Promise<Response | null> {
  const cfg = getAppwriteConfig();
  if (!cfg) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);

  try {
    const res = await fetch(`${cfg.endpoint}${path}`, {
      ...init,
      signal: controller.signal,
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        "X-Appwrite-Project": cfg.projectId,
        "X-Appwrite-Key": cfg.apiKey,
        ...(init.headers ?? {}),
      },
    });
    return res;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function createAppwriteDocument<T extends Record<string, unknown>>(
  collectionId: string,
  data: T,
  documentId = "unique()",
): Promise<AppwriteDocument<T> | null> {
  const cfg = getAppwriteConfig();
  if (!cfg) return null;

  const dbId = encodeURIComponent(cfg.databaseId);
  const tableId = encodeURIComponent(collectionId);

  let res = await appwriteFetch(`/tablesdb/${dbId}/tables/${tableId}/rows`, {
    method: "POST",
    body: JSON.stringify({ rowId: documentId, data }),
  });

  if (res && res.status === 404) {
    res = await appwriteFetch(
      `/databases/${dbId}/collections/${tableId}/documents`,
      {
        method: "POST",
        body: JSON.stringify({ documentId, data }),
      },
    );
  }

  if (!res || !res.ok) {
    return null;
  }

  try {
    return (await res.json()) as AppwriteDocument<T>;
  } catch {
    return null;
  }
}

export async function listAppwriteDocuments<T = Record<string, unknown>>(
  collectionId: string,
  queries: string[] = [],
): Promise<{ total: number; documents: Array<AppwriteDocument<T>> } | null> {
  const cfg = getAppwriteConfig();
  if (!cfg) return null;

  const params = new URLSearchParams();
  for (const q of queries) {
    params.append("queries[]", q);
  }
  const qs = params.toString();
  const dbId = encodeURIComponent(cfg.databaseId);
  const tableId = encodeURIComponent(collectionId);

  let res = await appwriteFetch(
    `/tablesdb/${dbId}/tables/${tableId}/rows${qs ? `?${qs}` : ""}`,
    { method: "GET" },
  );

  if (res && res.status === 404) {
    res = await appwriteFetch(
      `/databases/${dbId}/collections/${tableId}/documents${qs ? `?${qs}` : ""}`,
      { method: "GET" },
    );
  }

  if (!res || !res.ok) {
    return null;
  }

  try {
    const json = (await res.json()) as {
      total?: number;
      rows?: Array<AppwriteDocument<T>>;
      documents?: Array<AppwriteDocument<T>>;
    };
    const docs = json.rows ?? json.documents ?? [];
    return {
      total: typeof json.total === "number" ? json.total : docs.length,
      documents: docs,
    };
  } catch {
    return null;
  }
}

export async function deleteAppwriteDocument(
  collectionId: string,
  documentId: string,
): Promise<boolean> {
  const cfg = getAppwriteConfig();
  if (!cfg) return false;

  const dbId = encodeURIComponent(cfg.databaseId);
  const tableId = encodeURIComponent(collectionId);
  const rowId = encodeURIComponent(documentId);

  let res = await appwriteFetch(
    `/tablesdb/${dbId}/tables/${tableId}/rows/${rowId}`,
    { method: "DELETE" },
  );

  if (res && res.status === 404) {
    res = await appwriteFetch(
      `/databases/${dbId}/collections/${tableId}/documents/${rowId}`,
      { method: "DELETE" },
    );
  }

  return Boolean(res && res.ok);
}

export async function clearAppwriteCollection(
  collectionId: string,
): Promise<number> {
  let deleted = 0;
  // Delete in batches up to 500 rows to stay within request timeouts
  for (let batch = 0; batch < 10; batch++) {
    const res = await listAppwriteDocuments(collectionId, [
      JSON.stringify({ method: "limit", values: [50] }),
    ]);
    if (!res || res.documents.length === 0) break;

    const results = await Promise.all(
      res.documents.map((doc) => deleteAppwriteDocument(collectionId, doc.$id)),
    );
    const batchDeleted = results.filter(Boolean).length;
    deleted += batchDeleted;
    if (batchDeleted === 0) break;
  }
  return deleted;
}

export function isAppwriteAuthConfigured(): boolean {
  const endpoint = process.env.APPWRITE_ENDPOINT?.trim();
  const projectId = process.env.APPWRITE_PROJECT_ID?.trim();
  return Boolean(endpoint && projectId);
}

export async function authenticateWithAppwrite(
  email: string,
  password: string,
): Promise<{ ok: boolean; status: number; userId?: string }> {
  const endpoint = process.env.APPWRITE_ENDPOINT?.trim().replace(/\/+$/, "");
  const projectId = process.env.APPWRITE_PROJECT_ID?.trim();
  if (!endpoint || !projectId) {
    return { ok: false, status: 503 };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch(`${endpoint}/account/sessions/email`, {
      method: "POST",
      signal: controller.signal,
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        "X-Appwrite-Project": projectId,
      },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      return { ok: false, status: res.status };
    }

    const data = (await res.json().catch(() => ({}))) as { userId?: string };
    return { ok: true, status: res.status, userId: data.userId };
  } catch {
    return { ok: false, status: 502 };
  } finally {
    clearTimeout(timer);
  }
}
