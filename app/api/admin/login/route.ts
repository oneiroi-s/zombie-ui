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
  authenticateAdminTable,
  authenticateWithSupabase,
  isSupabaseAuthConfigured,
  isSupabaseConfigured,
} from "@/lib/supabase";
import { recordAnalyticsEvent } from "@/lib/analytics-store";
import { getEnv } from "@/lib/env";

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
      console.error("[admin/login] 503: ADMIN_SESSION_SECRET is missing");
      return NextResponse.json(
        {
          error:
            "Sign-in is currently unavailable. Please contact the site administrator.",
          code: "E_CFG_1",
        },
        { status: 503 },
      );
    }

    const creds = getAdminCredentials();
    const useSupabaseTable = isSupabaseConfigured();
    const useSupabaseAuth = isSupabaseAuthConfigured();

    let authenticatedViaTable = false;
    if (useSupabaseTable) {
      const tableRes = await authenticateAdminTable(
        parsed.data.email,
        parsed.data.password,
      );
      if (tableRes.found) {
        if (!tableRes.ok) {
          await recordAnalyticsEvent({
            event: "admin_login_failed",
            path: "/admin/login",
            label: "invalid_table_credentials",
          });
          return NextResponse.json(
            { error: "Invalid email or password." },
            { status: 401 },
          );
        }
        authenticatedViaTable = true;
      }
    }

    if (authenticatedViaTable) {
      // Authenticated via Supabase admin_users table
    } else if (useSupabaseAuth) {
      const configuredAdminEmail = getEnv("ADMIN_EMAIL");
      if (!configuredAdminEmail) {
        console.error("[admin/login] 503: ADMIN_EMAIL is missing");
        return NextResponse.json(
          {
            error:
              "Sign-in is currently unavailable. Please contact the site administrator.",
            code: "E_CFG_2",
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

      const authRes = await authenticateWithSupabase(
        parsed.data.email,
        parsed.data.password,
      );
      if (!authRes.ok) {
        await recordAnalyticsEvent({
          event: "admin_login_failed",
          path: "/admin/login",
          label: `supabase_status_${authRes.status}`,
        });
        return NextResponse.json(
          { error: "Invalid email or password." },
          { status: 401 },
        );
      }
    } else {
      if (!creds.configured) {
        console.error(
          "[admin/login] 503: Neither SUPABASE_URL+KEY nor ADMIN_PASSWORD is configured",
        );
        return NextResponse.json(
          {
            error:
              "Sign-in is currently unavailable. Please contact the site administrator.",
            code: "E_CFG_3",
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
