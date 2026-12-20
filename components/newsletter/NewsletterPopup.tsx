"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { ArrowRight, CheckCircle2, Mail, Sparkles, X } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

const DISMISS_KEY = "zombieui_newsletter_dismissed";
const SUBSCRIBED_KEY = "zombieui_newsletter_subscribed";
const ROLES = ["Founder", "Designer", "Engineer"] as const;
type RoleOption = (typeof ROLES)[number];

export function NewsletterPopup() {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);
  const [email, setEmail] = React.useState("");
  const [role, setRole] = React.useState<RoleOption | undefined>(undefined);
  const [note, setNote] = React.useState("");
  const [status, setStatus] = React.useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [errorMsg, setErrorMsg] = React.useState("");
  const [subscribed, setSubscribed] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const isAdminRoute = pathname?.startsWith("/admin");

  React.useEffect(() => {
    if (isAdminRoute) return;

    try {
      const alreadySubscribed =
        window.localStorage.getItem(SUBSCRIBED_KEY) === "1";
      const dismissed = window.localStorage.getItem(DISMISS_KEY) === "1";
      setSubscribed(alreadySubscribed);

      if (!alreadySubscribed && !dismissed) {
        const timer = window.setTimeout(() => {
          setOpen(true);
          trackEvent("newsletter_popup_open", {
            path: window.location.pathname,
            label: "auto_delay",
          });
        }, 5000);
        return () => window.clearTimeout(timer);
      }
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, [isAdminRoute]);

  React.useEffect(() => {
    const onOpenRequest = () => {
      setOpen(true);
      trackEvent("newsletter_popup_open", {
        path: window.location.pathname,
        label: "manual_trigger",
      });
    };
    window.addEventListener("zombieui:open-newsletter", onOpenRequest);
    return () =>
      window.removeEventListener("zombieui:open-newsletter", onOpenRequest);
  }, []);

  React.useEffect(() => {
    if (!open) return;
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 60);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (isAdminRoute) return null;

  const handleClose = () => {
    setOpen(false);
    try {
      window.localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Ignore storage errors
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const trimmed = email.trim();
    if (!trimmed) {
      setStatus("error");
      setErrorMsg("Please enter your email address.");
      return;
    }

    setStatus("submitting");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmed,
          role,
          note: note.trim() || undefined,
          sourcePath: pathname || "/",
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };

      if (!res.ok) {
        setStatus("error");
        setErrorMsg(data.error || "Unable to subscribe. Please try again.");
        return;
      }

      setStatus("success");
      setSubscribed(true);
      try {
        window.localStorage.setItem(SUBSCRIBED_KEY, "1");
      } catch {
        // Ignore storage errors
      }
      trackEvent("newsletter_subscribe_client", {
        path: pathname || "/",
        label: role || "subscriber",
      });
    } catch {
      setStatus("error");
      setErrorMsg("Network error. Please try again.");
    }
  };

  return (
    <>
      {!open && !subscribed && (
        <button
          type="button"
          onClick={() => {
            setOpen(true);
            trackEvent("newsletter_popup_open", {
              path: pathname || "/",
              label: "floating_pill",
            });
          }}
          data-track="newsletter_pill_click"
          aria-label="Open newsletter signup"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full border border-[rgba(250,204,21,0.35)] bg-[#111114]/95 px-3.5 py-2 text-[12px] font-medium text-[#f4f4f5] shadow-[0_12px_30px_rgba(0,0,0,0.45)] backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-[#facc15] hover:text-[#facc15] cursor-pointer"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          <Mail className="h-3.5 w-3.5 text-[#facc15]" />
          <span>Newsletter</span>
        </button>
      )}

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-[fadeIn_160ms_ease-out]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="newsletter-popup-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleClose();
          }}
        >
          <div className="relative w-full max-w-[440px] rounded-[16px] border border-[rgba(255,255,255,0.12)] bg-[#111114] p-6 text-[#f4f4f5] shadow-[0_24px_80px_rgba(0,0,0,0.65)]">
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close newsletter popup"
              data-track="newsletter_popup_close"
              className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-[#a1a1aa] transition-colors hover:border-white/25 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            {status === "success" ? (
              <div className="py-4 text-center space-y-3">
                <div className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-full border border-[rgba(250,204,21,0.35)] bg-[rgba(250,204,21,0.12)] text-[#facc15]">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <h2
                  id="newsletter-popup-title"
                  className="text-[20px] font-bold tracking-[-0.02em] text-white"
                  style={{
                    fontFamily:
                      "'Satoshi', ui-sans-serif, system-ui, sans-serif",
                  }}
                >
                  You&apos;re on the list
                </h2>
                <p className="text-[13.5px] leading-relaxed text-[#a1a1aa]">
                  We&apos;ll send new React &amp; Figma Make components, WebGL
                  shaders, and release notes straight to{" "}
                  <span className="text-[#fde047] font-medium">{email}</span>.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="inline-flex items-center justify-center rounded-lg bg-[#facc15] px-5 py-2.5 text-[12.5px] font-semibold text-[#111] transition-colors hover:bg-[#fde047] cursor-pointer"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(250,204,21,0.3)] bg-[rgba(250,204,21,0.08)] px-2.5 py-1 text-[11px] font-medium text-[#fde047]">
                  <Sparkles className="h-3 w-3" />
                  <span style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                    WEEKLY DROPS
                  </span>
                </div>

                <div className="space-y-1.5 pr-6">
                  <h2
                    id="newsletter-popup-title"
                    className="text-[22px] font-bold leading-tight tracking-[-0.02em] text-white"
                    style={{
                      fontFamily:
                        "'Satoshi', ui-sans-serif, system-ui, sans-serif",
                    }}
                  >
                    Get new interactive UI components
                  </h2>
                  <p className="text-[13.5px] leading-relaxed text-[#a1a1aa]">
                    New React TSX shaders, Figma Make exports, and design
                    engineering notes—zero spam.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <span
                    className="block text-[11px] uppercase tracking-wider text-[#8e8e98]"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    I am a (optional)
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {ROLES.map((r) => {
                      const active = role === r;
                      return (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setRole(active ? undefined : r)}
                          className={`rounded-lg border px-3 py-1.5 text-[12px] transition-colors cursor-pointer ${
                            active
                              ? "border-[#facc15] bg-[rgba(250,204,21,0.14)] text-[#fde047]"
                              : "border-white/10 bg-white/[0.03] text-[#a1a1aa] hover:border-white/25 hover:text-white"
                          }`}
                          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                        >
                          {r}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="newsletter-email" className="sr-only">
                    Email address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717a]" />
                    <input
                      ref={inputRef}
                      id="newsletter-email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="you@company.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (status === "error") {
                          setStatus("idle");
                          setErrorMsg("");
                        }
                      }}
                      className="w-full rounded-[10px] border border-white/15 bg-[#18181c] py-2.5 pl-10 pr-3.5 text-[13.5px] text-white placeholder:text-[#71717a] focus:border-[#facc15] focus:outline-none"
                    />
                  </div>

                  {status === "error" && errorMsg && (
                    <p className="text-[12px] text-[#f87171]" role="alert">
                      {errorMsg}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="newsletter-note"
                    className="block text-[11px] uppercase tracking-wider text-[#8e8e98]"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    What are you building? (optional)
                  </label>
                  <textarea
                    id="newsletter-note"
                    rows={3}
                    maxLength={500}
                    placeholder="Share components, shaders, or Figma Make exports you'd like next..."
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="w-full resize-none rounded-[10px] border border-white/15 bg-[#18181c] px-3.5 py-2.5 text-[13px] text-white placeholder:text-[#71717a] focus:border-[#facc15] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={status === "submitting"}
                  data-track="newsletter_submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#facc15] px-4 py-2.5 text-[13px] font-semibold text-[#111] transition-colors hover:bg-[#fde047] disabled:opacity-60 cursor-pointer"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  <span>
                    {status === "submitting" ? "Subscribing..." : "Subscribe"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <p className="text-center text-[11px] text-[#71717a]">
                  Unsubscribe anytime. Stored securely in Appwrite.
                </p>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
