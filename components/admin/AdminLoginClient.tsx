"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

export function AdminLoginClient() {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    trackEvent("admin_login_attempt", { path: "/admin/login" });

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!res.ok) {
        trackEvent("admin_login_failed", {
          path: "/admin/login",
          label: `status_${res.status}`,
        });
        setError(data.error || "Sign in failed.");
        setLoading(false);
        return;
      }

      trackEvent("admin_login_success", { path: "/admin/login" });
      router.push("/admin");
      router.refresh();
    } catch {
      trackEvent("admin_login_failed", {
        path: "/admin/login",
        label: "network_error",
      });
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-[#f4f4f5] flex flex-col justify-center items-center px-4 py-12 font-sans">
      <div className="w-full max-w-[400px] rounded-[14px] border border-[#24242b] bg-[#111115] p-6 shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 no-underline text-[#f4f4f5]"
          >
            <img
              src="/logo.jpg"
              alt="Zombie UI logo"
              width={32}
              height={32}
              className="w-8 h-8 rounded-[7px] object-cover bg-white [image-rendering:pixelated] border border-[#262634]"
            />
            <span className="text-[14px] font-semibold tracking-[-0.01em]">
              Zombie UI
            </span>
          </Link>
          <span className="text-[11px] font-mono uppercase tracking-[0.06em] px-2 py-0.5 rounded-[6px] bg-[#18181f] border border-[#272730] text-[#a1a1aa]">
            Admin
          </span>
        </div>

        <h1 className="m-0 text-[22px] font-semibold tracking-[-0.02em] text-[#f4f4f5]">
          Sign in to Analytics
        </h1>
        <p className="mt-1.5 mb-6 text-[13px] leading-[1.5] text-[#9a9aa6]">
          Access component usage, click tracking, and login telemetry.
        </p>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-[8px] border border-[rgba(239,68,68,0.4)] bg-[rgba(239,68,68,0.1)] px-3 py-2.5 text-[12.5px] text-[#fca5a5]"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="admin-email"
              className="text-[12px] font-medium text-[#d4d4d8]"
            >
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@zombieui.xyz"
              className="h-10 w-full rounded-[8px] border border-[#272730] bg-[#0b0b0f] px-3 text-[13px] text-[#f4f4f5] outline-none focus:border-[#facc15]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="admin-password"
              className="text-[12px] font-medium text-[#d4d4d8]"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="h-10 w-full rounded-[8px] border border-[#272730] bg-[#0b0b0f] pl-3 pr-16 text-[13px] text-[#f4f4f5] outline-none focus:border-[#facc15]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-1 rounded-[5px] border-0 bg-transparent text-[11px] font-medium text-[#9a9aa6] cursor-pointer hover:text-[#f4f4f5]"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            data-track="admin_login_submit"
            className="mt-1 h-10 w-full rounded-[8px] bg-[#facc15] border border-[#eab308] text-[#141413] text-[13px] font-semibold cursor-pointer hover:bg-[#fde047] disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-[#1e1e25] flex items-center justify-between text-[12px] text-[#71717a]">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[#a1a1aa] no-underline hover:text-[#f4f4f5]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Zombie UI</span>
          </Link>
          <span>Appwrite Auth + Analytics</span>
        </div>
      </div>
    </div>
  );
}
