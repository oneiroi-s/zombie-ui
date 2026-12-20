import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getServerAdminSession,
  isSameOriginRequest,
} from "@/lib/admin-auth";
import {
  getNewsletterPopupConfig,
  updateNewsletterPopupConfig,
} from "@/lib/newsletter-store";

const PopupConfigSchema = z.object({
  enabled: z.boolean().optional(),
  delayMs: z.number().int().min(0).max(60000).optional(),
  cooldownHours: z.number().int().min(0).max(720).optional(),
  title: z.string().trim().min(1).max(120).optional(),
  subtitle: z.string().trim().min(1).max(240).optional(),
});

export async function GET() {
  return NextResponse.json(getNewsletterPopupConfig(), {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function PUT(req: Request) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }

  const session = await getServerAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const json = await req.json();
    const parsed = PopupConfigSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid popup configuration" },
        { status: 400 },
      );
    }

    const updated = updateNewsletterPopupConfig(parsed.data);
    return NextResponse.json(updated, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json({ error: "Malformed JSON" }, { status: 400 });
  }
}
