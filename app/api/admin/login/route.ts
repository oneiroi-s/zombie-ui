import { NextResponse } from "next/server";
import { z } from "zod";
import {
  ADMIN_COOKIE_NAME,
  constantTimeEqual,
  getAdminCredentials,
  isAdminSessionSecretConfigured,
  signAdminSession,
} from "@/lib/admin-auth";
import {
  authenticateWithAppwrite,
  isAppwriteAuthConfigured,
} from "@/lib/appwrite";
import { recordAnalyticsEvent } from "@/lib/analytics-store";

const LoginSchema = z.object({
  email: z.string().trim().email().max(120),
  password: z.string().min(1).max(200),
});

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parsed = LoginSchema.safeParse(json);
    if (!parsed.success) {
      await recordAnalyticsEvent({
        event: "admin_login_failed",
        path: "/admin/login",
        label: "invalid_format",
      });
      return NextResponse.json(
        { error: "Enter a valid email and password." },
        { status: 400 }
      );
    }

    if (!isAdminSessionSecretConfigured()) {
      return NextResponse.json(
        {
          error:
            "Admin session secret is not configured. Set ADMIN_SESSION_SECRET in environment variables.",
        },
        { status: 503 },
      );
    }

    const creds = getAdminCredentials();
    const useAppwriteAuth = isAppwriteAuthConfigured();

    if (useAppwriteAuth) {
      const configuredAdminEmail = process.env.ADMIN_EMAIL?.trim();
      if (!configuredAdminEmail) {
        return NextResponse.json(
          {
            error:
              "Admin allowlist is not configured. Set ADMIN_EMAIL in environment variables.",
          },
          { status: 503 },
        );
      }

      if (
        !constantTimeEqual(
          parsed.data.email.toLowerCase(),
          configuredAdminEmail.toLowerCase(),
        )
      ) {
        await recordAnalyticsEvent({
          event: "admin_login_failed",
          path: "/admin/login",
          label: "unauthorized_email",
        });
        return NextResponse.json(
          { error: "Invalid email or password." },
          { status: 401 },
        );
      }

      const authRes = await authenticateWithAppwrite(
        parsed.data.email,
        parsed.data.password,
      );
      if (!authRes.ok) {
        await recordAnalyticsEvent({
          event: "admin_login_failed",
          path: "/admin/login",
          label: `appwrite_status_${authRes.status}`,
        });
        return NextResponse.json(
          { error: "Invalid email or password." },
          { status: 401 },
        );
      }
    } else {
      if (!creds.configured) {
        return NextResponse.json(
          {
            error:
              "Admin login is not configured. Set APPWRITE_ENDPOINT + APPWRITE_PROJECT_ID or ADMIN_PASSWORD.",
          },
          { status: 503 },
        );
      }

      const emailMatch = constantTimeEqual(
        parsed.data.email.toLowerCase(),
        creds.email.toLowerCase(),
      );
      const passwordMatch = constantTimeEqual(
        parsed.data.password,
        creds.password,
      );

      if (!emailMatch || !passwordMatch) {
        await recordAnalyticsEvent({
          event: "admin_login_failed",
          path: "/admin/login",
          label: "invalid_credentials",
        });
        return NextResponse.json(
          { error: "Invalid email or password." },
          { status: 401 },
        );
      }
    }

    const sessionEmail = parsed.data.email;
    const token = await signAdminSession(sessionEmail);
    await recordAnalyticsEvent({
      event: "admin_login_success",
      path: "/admin/login",
      label: sessionEmail,
    });

    const res = NextResponse.json({ ok: true, email: sessionEmail });
    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
