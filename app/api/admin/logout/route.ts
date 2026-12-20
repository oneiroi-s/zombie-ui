import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  isSameOriginRequest,
} from "@/lib/admin-auth";
import { recordAnalyticsEvent } from "@/lib/analytics-store";

export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }
  await recordAnalyticsEvent({
    event: "admin_logout",
    path: "/admin",
  });

  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}
