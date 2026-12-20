import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getNewsletterSummary,
  subscribeNewsletter,
} from "@/lib/newsletter-store";
import { recordAnalyticsEvent } from "@/lib/analytics-store";
import { getServerAdminSession } from "@/lib/admin-auth";

const NewsletterSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").max(160),
  role: z.enum(["Founder", "Designer", "Engineer"]).optional(),
  note: z.string().trim().max(500).optional(),
  sourcePath: z.string().max(160).optional(),
});

export async function GET() {
  const session = await getServerAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const summary = await getNewsletterSummary();
  return NextResponse.json(summary, {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parsed = NewsletterSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Please enter a valid email address.",
        },
        { status: 400 },
      );
    }

    const result = await subscribeNewsletter(parsed.data);

    await recordAnalyticsEvent({
      event: "newsletter_subscribe",
      path: parsed.data.sourcePath || "/",
      label: parsed.data.role || "subscriber",
    });

    return NextResponse.json(
      {
        ok: true,
        id: result.subscriber.id,
        storage: result.storage,
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to subscribe right now. Please try again." },
      { status: 400 },
    );
  }
}
