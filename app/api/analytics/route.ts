import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getServerAdminSession,
  isSameOriginRequest,
} from "@/lib/admin-auth";
import {
  clearAnalyticsData,
  getAnalyticsSummary,
  recordAnalyticsEvent,
} from "@/lib/analytics-store";
import { clearNewsletterData } from "@/lib/newsletter-store";

const AnalyticsEventSchema = z.object({
  event: z
    .string()
    .trim()
    .min(1)
    .max(64)
    .regex(/^[a-z0-9_]+$/i, "Invalid event name"),
  path: z.string().trim().max(160).optional(),
  label: z.string().trim().max(80).optional(),
  component: z.string().trim().max(80).optional(),
});

function isPrivilegedEvent(event: string): boolean {
  const lower = event.toLowerCase();
  return lower.startsWith("admin_") || lower === "newsletter_subscribe";
}

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parsed = AnalyticsEventSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid event payload" }, { status: 400 });
    }
    if (isPrivilegedEvent(parsed.data.event)) {
      return NextResponse.json({ error: "Forbidden event name" }, { status: 403 });
    }
    const record = await recordAnalyticsEvent(parsed.data);
    return NextResponse.json({ ok: true, id: record.id }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Malformed JSON" }, { status: 400 });
  }
}

export async function GET() {
  const session = await getServerAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(await getAnalyticsSummary(), {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function DELETE(req: Request) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }
  const session = await getServerAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(req.url);
  const scope = url.searchParams.get("scope") || "analytics";

  const analyticsResult = await clearAnalyticsData();
  const newsletterResult =
    scope === "all" ? await clearNewsletterData() : { deletedFromDb: 0 };

  return NextResponse.json(
    {
      ok: true,
      deletedAnalytics: analyticsResult.deletedFromDb,
      deletedNewsletter: newsletterResult.deletedFromDb,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
