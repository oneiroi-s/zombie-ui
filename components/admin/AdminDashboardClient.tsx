"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowRight,
  Database,
  Download,
  ExternalLink,
  Eye,
  LogOut,
  Mail,
  MousePointerClick,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import type {
  AnalyticsRecord,
  ComponentCluster,
} from "@/lib/analytics-store";
import type {
  NewsletterPopupConfig,
  NewsletterSummary,
} from "@/lib/newsletter-store";

interface AnalyticsSummary {
  storage: "appwrite" | "memory";
  totalEvents: number;
  pageViews: number;
  buttonClicks: number;
  adminLogins: number;
  adminLoginFailures: number;
  topEvents: Array<{ name: string; count: number }>;
  topPaths: Array<{ name: string; count: number }>;
  topComponents: Array<{ name: string; count: number }>;
  componentClusters: ComponentCluster[];
  recentEvents: AnalyticsRecord[];
}

type AdminTab = "overview" | "activity" | "newsletter";
type ActivityFilter = "all" | "clicks" | "views" | "newsletter" | "auth";

function formatUtcTime(ts: number) {
  return `${new Date(ts).toISOString().slice(11, 19)} UTC`;
}

function formatUtcDateTime(ts: number) {
  return `${new Date(ts).toISOString().slice(0, 19).replace("T", " ")} UTC`;
}

function RankedBarList({
  title,
  emptyText,
  items,
  accentClass = "bg-[#facc15]",
  valueClass = "text-[#facc15]",
}: {
  title: string;
  emptyText: string;
  items: Array<{ name: string; count: number }>;
  accentClass?: string;
  valueClass?: string;
}) {
  const max = items[0]?.count || 1;

  return (
    <div className="rounded-[14px] border border-white/10 bg-[#111115] overflow-hidden flex flex-col">
      <div className="px-4 py-3 border-b border-white/[0.07] flex items-center justify-between">
        <span className="text-[13px] font-semibold text-[#f4f4f5]">
          {title}
        </span>
        <span className="text-[11px] font-mono text-[#71717a]">
          {items.length} tracked
        </span>
      </div>
      <div className="p-2.5 flex-1">
        {items.length === 0 ? (
          <div className="px-3 py-8 text-center text-[12.5px] text-[#71717a]">
            {emptyText}
          </div>
        ) : (
          <div className="space-y-1.5">
            {items.map((row) => {
              const pct = Math.max(6, Math.round((row.count / max) * 100));
              return (
                <div
                  key={row.name}
                  className="relative overflow-hidden rounded-[8px] px-3 py-2 bg-white/[0.02] hover:bg-white/[0.04] transition-colors"
                >
                  <div
                    className={`absolute inset-y-0 left-0 opacity-[0.11] ${accentClass}`}
                    style={{ width: `${pct}%` }}
                  />
                  <div className="relative flex items-center justify-between gap-3 text-[12.5px]">
                    <span className="font-mono text-[#e4e4e7] truncate">
                      {row.name}
                    </span>
                    <span
                      className={`font-mono font-semibold tabular-nums shrink-0 ${valueClass}`}
                    >
                      {row.count}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export function AdminDashboardClient({
  email,
  initialData,
  initialNewsletter,
  initialPopupConfig,
}: {
  email: string;
  initialData: AnalyticsSummary;
  initialNewsletter: NewsletterSummary;
  initialPopupConfig: NewsletterPopupConfig;
}) {
  const router = useRouter();
  const [data, setData] = React.useState<AnalyticsSummary>(initialData);
  const [newsletter, setNewsletter] =
    React.useState<NewsletterSummary>(initialNewsletter);
  const [popupConfig, setPopupConfig] =
    React.useState<NewsletterPopupConfig>(initialPopupConfig);
  const [savingConfig, setSavingConfig] = React.useState(false);
  const [configSavedMsg, setConfigSavedMsg] = React.useState<string | null>(
    null,
  );
  const [refreshing, setRefreshing] = React.useState(false);
  const [clearing, setClearing] = React.useState(false);
  const [confirmClear, setConfirmClear] = React.useState(false);
  const [autoRefresh, setAutoRefresh] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);
  const [lastUpdatedTs, setLastUpdatedTs] = React.useState<number>(() =>
    Date.now(),
  );

  const [activeTab, setActiveTab] = React.useState<AdminTab>("overview");
  const [activityFilter, setActivityFilter] =
    React.useState<ActivityFilter>("all");
  const [activityQuery, setActivityQuery] = React.useState("");
  const [subscriberQuery, setSubscriberQuery] = React.useState("");

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const handleRefresh = React.useCallback(async () => {
    setRefreshing(true);
    try {
      const [analyticsRes, newsletterRes] = await Promise.all([
        fetch("/api/analytics", { cache: "no-store" }),
        fetch("/api/newsletter", { cache: "no-store" }),
      ]);
      if (analyticsRes.status === 401 || newsletterRes.status === 401) {
        router.push("/admin/login");
        return;
      }
      if (analyticsRes.ok) {
        const next = (await analyticsRes.json()) as AnalyticsSummary;
        setData(next);
      }
      if (newsletterRes.ok) {
        const nextNewsletter =
          (await newsletterRes.json()) as NewsletterSummary;
        setNewsletter(nextNewsletter);
      }
      setLastUpdatedTs(Date.now());
    } finally {
      setRefreshing(false);
    }
  }, [router]);

  React.useEffect(() => {
    if (!autoRefresh) return;
    const id = window.setInterval(() => {
      void handleRefresh();
    }, 15000);
    return () => window.clearInterval(id);
  }, [autoRefresh, handleRefresh]);

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const handleClearAll = async () => {
    if (!confirmClear) {
      setConfirmClear(true);
      window.setTimeout(() => setConfirmClear(false), 4000);
      return;
    }

    setClearing(true);
    setConfirmClear(false);
    try {
      const res = await fetch("/api/analytics?scope=all", {
        method: "DELETE",
      });
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      if (res.ok) {
        await handleRefresh();
      }
    } finally {
      setClearing(false);
    }
  };

  const handleSavePopupConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingConfig(true);
    setConfigSavedMsg(null);
    try {
      const res = await fetch("/api/newsletter/config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(popupConfig),
      });
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      if (res.ok) {
        const updated = (await res.json()) as NewsletterPopupConfig;
        setPopupConfig(updated);
        setConfigSavedMsg("Saved");
        window.setTimeout(() => setConfigSavedMsg(null), 2500);
      } else {
        setConfigSavedMsg("Failed to save");
      }
    } finally {
      setSavingConfig(false);
    }
  };

  const handleExportCsv = () => {
    const header = ["Subscribed At (UTC)", "Email", "Role", "Note", "Source Page"];
    const rows = newsletter.subscribers.map((s) => [
      new Date(s.ts).toISOString(),
      s.email,
      s.role || "",
      s.note || "",
      s.sourcePath,
    ]);
    const csv = [header, ...rows]
      .map((line) =>
        line.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","),
      )
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `zombieui-newsletter-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredEvents = React.useMemo(() => {
    const q = activityQuery.trim().toLowerCase();
    return data.recentEvents.filter((ev) => {
      if (activityFilter === "views" && ev.event !== "page_view") return false;
      if (
        activityFilter === "newsletter" &&
        !ev.event.startsWith("newsletter_")
      ) {
        return false;
      }
      if (activityFilter === "auth" && !ev.event.startsWith("admin_")) {
        return false;
      }
      if (
        activityFilter === "clicks" &&
        (ev.event === "page_view" ||
          ev.event.startsWith("admin_") ||
          ev.event.startsWith("newsletter_"))
      ) {
        return false;
      }

      if (!q) return true;
      return (
        ev.event.toLowerCase().includes(q) ||
        ev.path.toLowerCase().includes(q) ||
        (ev.label?.toLowerCase().includes(q) ?? false) ||
        (ev.component?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [data.recentEvents, activityFilter, activityQuery]);

  const filteredSubscribers = React.useMemo(() => {
    const q = subscriberQuery.trim().toLowerCase();
    if (!q) return newsletter.subscribers;
    return newsletter.subscribers.filter(
      (sub) =>
        sub.email.toLowerCase().includes(q) ||
        (sub.role?.toLowerCase().includes(q) ?? false) ||
        sub.sourcePath.toLowerCase().includes(q),
    );
  }, [newsletter.subscribers, subscriberQuery]);

  const clickRate =
    data.pageViews > 0
      ? ((data.buttonClicks / data.pageViews) * 100).toFixed(1)
      : "0.0";

  return (
    <div className="min-h-screen bg-[#09090b] text-[#f4f4f5] font-sans">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#09090b]/90 backdrop-blur-md px-5 sm:px-6 py-3.5">
        <div className="max-w-[1240px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 no-underline text-[#f4f4f5]"
            >
              <img
                src="/logo.jpg"
                alt="Zombie UI logo"
                width={30}
                height={30}
                className="w-[30px] h-[30px] rounded-[6px] object-cover bg-white [image-rendering:pixelated] border border-[#262634]"
              />
              <span className="text-[14px] font-semibold tracking-[-0.01em]">
                Zombie UI
              </span>
            </Link>
            <span className="text-[#52525b]">/</span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(250,204,21,0.28)] bg-[rgba(250,204,21,0.08)] px-2.5 py-0.5 text-[11.5px] font-medium text-[#fde047]">
              Admin Analytics
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className="hidden sm:inline text-[11.5px] font-mono text-[#71717a] mr-1"
              suppressHydrationWarning
            >
              Updated{" "}
              {mounted
                ? new Date(lastUpdatedTs).toLocaleTimeString()
                : formatUtcTime(lastUpdatedTs)}
            </span>

            <button
              type="button"
              onClick={() => setAutoRefresh((v) => !v)}
              className={`h-8 px-2.5 rounded-[8px] border text-[11.5px] font-mono transition-colors cursor-pointer ${
                autoRefresh
                  ? "border-[rgba(250,204,21,0.45)] bg-[rgba(250,204,21,0.12)] text-[#fde047]"
                  : "border-white/10 bg-[#141418] text-[#a1a1aa] hover:text-white"
              }`}
              title="Toggle 15s auto-refresh"
            >
              {autoRefresh ? "Live: 15s" : "Live: Off"}
            </button>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-[8px] border border-white/10 bg-[#141418] text-[#e4e4e7] text-[12px] font-medium cursor-pointer hover:border-white/25 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
              />
              <span>{refreshing ? "Syncing..." : "Refresh"}</span>
            </button>

            <button
              type="button"
              onClick={handleClearAll}
              disabled={clearing}
              className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-[8px] border text-[12px] font-medium cursor-pointer transition-colors disabled:opacity-60 ${
                confirmClear
                  ? "border-[rgba(239,68,68,0.65)] bg-[rgba(239,68,68,0.18)] text-[#fecaca]"
                  : "border-white/10 bg-[#141418] text-[#fca5a5] hover:border-[rgba(239,68,68,0.45)]"
              }`}
              title="Delete all analytics & newsletter data from memory and Appwrite DB"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>
                {clearing
                  ? "Clearing..."
                  : confirmClear
                    ? "Confirm Delete?"
                    : "Clear All"}
              </span>
            </button>

            <span className="hidden md:inline text-[12px] text-[#8e8e98] font-mono px-2">
              {email}
            </span>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-[8px] border border-white/10 bg-[#141418] text-[#fca5a5] text-[12px] font-medium cursor-pointer hover:border-[rgba(239,68,68,0.45)]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1240px] mx-auto px-5 sm:px-6 py-7 flex flex-col gap-6">
        {/* Connection Status Banner */}
        <div className="rounded-[12px] border border-white/10 bg-[#111115] px-4 py-3 text-[12.5px] text-[#d4d4d8] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-2">
              <Database className="h-4 w-4 text-[#facc15]" />
              <span>
                Analytics DB:{" "}
                <strong
                  className={
                    data.storage === "appwrite"
                      ? "text-[#4ade80]"
                      : "text-[#fde047]"
                  }
                >
                  {data.storage === "appwrite"
                    ? "Appwrite Connected"
                    : "In-memory Fallback"}
                </strong>
              </span>
            </span>
            <span className="text-white/15 hidden sm:inline">|</span>
            <span className="inline-flex items-center gap-2">
              <Mail className="h-4 w-4 text-[#facc15]" />
              <span>
                Newsletter DB:{" "}
                <strong
                  className={
                    newsletter.storage === "appwrite"
                      ? "text-[#4ade80]"
                      : "text-[#fde047]"
                  }
                >
                  {newsletter.storage === "appwrite"
                    ? "Appwrite Connected"
                    : "In-memory Fallback"}
                </strong>
              </span>
            </span>
            <span className="text-white/15 hidden md:inline">|</span>
            <span className="text-[12px] text-[#8e8e98] hidden md:inline">
              GTM <code className="text-[#fde047]">GTM-KMF3T92W</code> · GA4{" "}
              <code className="text-[#fde047]">G-91BY2Q8XV4</code>
            </span>
          </div>

          <a
            href="https://analytics.google.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[#facc15] font-medium no-underline hover:underline text-[12px]"
          >
            <span>Open GA4</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
          <div className="rounded-[14px] border border-white/10 bg-[#111115] p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between text-[#8e8e98]">
              <span className="text-[12px]">Total Events</span>
              <Activity className="h-4 w-4 text-[#a1a1aa]" />
            </div>
            <span className="text-[28px] font-semibold tracking-[-0.02em] tabular-nums text-white">
              {data.totalEvents}
            </span>
            <span className="text-[11px] text-[#71717a]">
              All tracked interactions
            </span>
          </div>

          <div className="rounded-[14px] border border-white/10 bg-[#111115] p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between text-[#8e8e98]">
              <span className="text-[12px]">Page Views</span>
              <Eye className="h-4 w-4 text-[#60a5fa]" />
            </div>
            <span className="text-[28px] font-semibold tracking-[-0.02em] tabular-nums text-white">
              {data.pageViews}
            </span>
            <span className="text-[11px] text-[#71717a]">
              Across {data.topPaths.length} active routes
            </span>
          </div>

          <div className="rounded-[14px] border border-[rgba(250,204,21,0.25)] bg-[#111115] p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between text-[#8e8e98]">
              <span className="text-[12px]">Button &amp; CTA Clicks</span>
              <MousePointerClick className="h-4 w-4 text-[#facc15]" />
            </div>
            <span className="text-[28px] font-semibold tracking-[-0.02em] tabular-nums text-[#facc15]">
              {data.buttonClicks}
            </span>
            <span className="text-[11px] text-[#a1a1aa]">
              {clickRate}% clicks per view
            </span>
          </div>

          <div className="rounded-[14px] border border-white/10 bg-[#111115] p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between text-[#8e8e98]">
              <span className="text-[12px]">Newsletter</span>
              <Mail className="h-4 w-4 text-[#4ade80]" />
            </div>
            <span className="text-[28px] font-semibold tracking-[-0.02em] tabular-nums text-white">
              {newsletter.totalSubscribers}
            </span>
            <span className="text-[11px] text-[#71717a]">
              Total subscribers
            </span>
          </div>

          <div className="rounded-[14px] border border-white/10 bg-[#111115] p-4 flex flex-col gap-2 col-span-2 md:col-span-1">
            <div className="flex items-center justify-between text-[#8e8e98]">
              <span className="text-[12px]">Admin Auth</span>
              <ShieldCheck className="h-4 w-4 text-[#a78bfa]" />
            </div>
            <span className="text-[28px] font-semibold tracking-[-0.02em] tabular-nums text-white">
              {data.adminLogins}{" "}
              <span className="text-[14px] font-normal text-[#f87171]">
                ({data.adminLoginFailures} failed)
              </span>
            </span>
            <span className="text-[11px] text-[#71717a]">
              Successful &amp; blocked logins
            </span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div className="inline-flex items-center gap-1.5 rounded-[10px] border border-white/10 bg-[#111115] p-1">
            {(
              [
                { id: "overview", label: "Overview" },
                {
                  id: "activity",
                  label: `Activity Stream (${data.recentEvents.length})`,
                },
                {
                  id: "newsletter",
                  label: `Newsletter (${newsletter.totalSubscribers})`,
                },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-1.5 rounded-[7px] text-[12.5px] font-medium transition-colors cursor-pointer ${
                    active
                      ? "bg-[#facc15] text-[#111] font-semibold"
                      : "text-[#a1a1aa] hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab 1: Overview */}
        {activeTab === "overview" && (
          <div className="flex flex-col gap-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <RankedBarList
                title="Top Tracked Events"
                emptyText="No events recorded yet."
                items={data.topEvents}
                accentClass="bg-[#facc15]"
                valueClass="text-[#facc15]"
              />
              <RankedBarList
                title="Top Pages"
                emptyText="No page views recorded yet."
                items={data.topPaths}
                accentClass="bg-[#60a5fa]"
                valueClass="text-[#93c5fd]"
              />
              <RankedBarList
                title="Top Components"
                emptyText="No component-tagged clicks yet."
                items={data.topComponents}
                accentClass="bg-[#4ade80]"
                valueClass="text-[#86efac]"
              />
            </div>

            {/* Component Clusters */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[14px] font-semibold text-[#f4f4f5] m-0">
                  Component Analytics Clusters
                </h2>
                <span className="text-[11.5px] font-mono text-[#71717a]">
                  Grouped by playground component
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {data.componentClusters.map((cluster) => (
                  <div
                    key={cluster.slug}
                    className="rounded-[14px] border border-white/10 bg-[#111115] p-4 flex flex-col gap-3 hover:border-white/20 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[13.5px] font-semibold text-white">
                          {cluster.name}
                        </div>
                        <div className="text-[11px] font-mono text-[#71717a]">
                          {cluster.path}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setActivityQuery(cluster.slug);
                          setActivityFilter("all");
                          setActiveTab("activity");
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-mono text-[#facc15] hover:underline cursor-pointer shrink-0"
                      >
                        <span>Inspect</span>
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-[8px] bg-white/[0.03] border border-white/[0.06] px-2.5 py-2 flex items-center justify-between">
                        <span className="text-[11px] text-[#8e8e98]">Views</span>
                        <span className="text-[13px] font-mono font-semibold text-[#93c5fd] tabular-nums">
                          {cluster.views}
                        </span>
                      </div>
                      <div className="rounded-[8px] bg-white/[0.03] border border-white/[0.06] px-2.5 py-2 flex items-center justify-between">
                        <span className="text-[11px] text-[#8e8e98]">
                          Clicks
                        </span>
                        <span className="text-[13px] font-mono font-semibold text-[#facc15] tabular-nums">
                          {cluster.clicks}
                        </span>
                      </div>
                    </div>

                    <div className="border-t border-white/[0.06] pt-2.5 flex-1">
                      {cluster.actions.length === 0 ? (
                        <div className="text-[11.5px] text-[#71717a] py-2">
                          No button interactions yet.
                        </div>
                      ) : (
                        <div className="space-y-1">
                          {cluster.actions.map((act) => (
                            <div
                              key={act.name}
                              className="flex items-center justify-between gap-2 text-[11.5px]"
                            >
                              <span className="font-mono text-[#d4d4d8] truncate">
                                {act.name}
                              </span>
                              <span className="font-mono text-[#facc15] font-semibold tabular-nums shrink-0">
                                {act.count}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[14px] border border-white/10 bg-[#111115] overflow-hidden">
              <div className="px-4 py-3 border-b border-white/[0.07] flex items-center justify-between">
                <span className="text-[13px] font-semibold text-[#f4f4f5]">
                  Latest Events
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab("activity")}
                  className="inline-flex items-center gap-1 text-[12px] text-[#facc15] hover:underline cursor-pointer"
                >
                  <span>View all</span>
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-[12.5px]">
                  <thead>
                    <tr className="border-b border-white/[0.07] text-[#71717a] text-left">
                      <th className="px-4 py-2.5 font-medium">Time</th>
                      <th className="px-4 py-2.5 font-medium">Event</th>
                      <th className="px-4 py-2.5 font-medium">Path</th>
                      <th className="px-4 py-2.5 font-medium">
                        Label / Component
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentEvents.length === 0 ? (
                      <tr>
                        <td
                          colSpan={4}
                          className="px-4 py-8 text-center text-[#71717a]"
                        >
                          No recent activity yet.
                        </td>
                      </tr>
                    ) : (
                      data.recentEvents.slice(0, 10).map((ev) => (
                        <tr
                          key={ev.id}
                          className="border-b border-white/[0.04] last:border-b-0 hover:bg-white/[0.02]"
                        >
                          <td
                            className="px-4 py-2.5 font-mono text-[#71717a] whitespace-nowrap"
                            suppressHydrationWarning
                          >
                            {mounted
                              ? new Date(ev.ts).toLocaleTimeString()
                              : formatUtcTime(ev.ts)}
                          </td>
                          <td className="px-4 py-2.5 font-mono text-[#facc15]">
                            {ev.event}
                          </td>
                          <td className="px-4 py-2.5 font-mono text-[#d4d4d8]">
                            {ev.path}
                          </td>
                          <td className="px-4 py-2.5 text-[#a1a1aa]">
                            {[ev.component, ev.label]
                              .filter(Boolean)
                              .join(" · ") || "—"}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Activity Stream */}
        {activeTab === "activity" && (
          <div className="rounded-[14px] border border-white/10 bg-[#111115] overflow-hidden">
            <div className="px-4 py-3 border-b border-white/[0.07] flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: "all", label: "All" },
                    { id: "clicks", label: "Buttons & CTAs" },
                    { id: "views", label: "Page Views" },
                    { id: "newsletter", label: "Newsletter" },
                    { id: "auth", label: "Admin Auth" },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setActivityFilter(f.id)}
                    className={`px-2.5 py-1 rounded-[6px] text-[12px] transition-colors cursor-pointer ${
                      activityFilter === f.id
                        ? "bg-[rgba(250,204,21,0.16)] text-[#fde047] border border-[rgba(250,204,21,0.35)]"
                        : "bg-white/[0.03] text-[#a1a1aa] border border-white/10 hover:text-white"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-[240px]">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#71717a]" />
                <input
                  type="text"
                  value={activityQuery}
                  onChange={(e) => setActivityQuery(e.target.value)}
                  placeholder="Filter events, paths, labels..."
                  className="w-full h-8 rounded-[8px] border border-white/10 bg-[#18181d] pl-8 pr-3 text-[12px] text-white placeholder:text-[#71717a] focus:border-[#facc15] focus:outline-none"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-[12.5px]">
                <thead>
                  <tr className="border-b border-white/[0.07] text-[#71717a] text-left">
                    <th className="px-4 py-2.5 font-medium">Time</th>
                    <th className="px-4 py-2.5 font-medium">Event</th>
                    <th className="px-4 py-2.5 font-medium">Path</th>
                    <th className="px-4 py-2.5 font-medium">
                      Label / Component
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEvents.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-4 py-10 text-center text-[#71717a]"
                      >
                        No matching events found.
                      </td>
                    </tr>
                  ) : (
                    filteredEvents.map((ev) => (
                      <tr
                        key={ev.id}
                        className="border-b border-white/[0.04] last:border-b-0 hover:bg-white/[0.02]"
                      >
                        <td
                          className="px-4 py-2.5 font-mono text-[#71717a] whitespace-nowrap"
                          suppressHydrationWarning
                        >
                          {mounted
                            ? new Date(ev.ts).toLocaleTimeString()
                            : formatUtcTime(ev.ts)}
                        </td>
                        <td className="px-4 py-2.5 font-mono text-[#facc15]">
                          {ev.event}
                        </td>
                        <td className="px-4 py-2.5 font-mono text-[#d4d4d8]">
                          {ev.path}
                        </td>
                        <td className="px-4 py-2.5 text-[#a1a1aa]">
                          {[ev.component, ev.label]
                            .filter(Boolean)
                            .join(" · ") || "—"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Newsletter Subscribers & Popup Config */}
        {activeTab === "newsletter" && (
          <div className="flex flex-col gap-4">
            <form
              onSubmit={handleSavePopupConfig}
              className="rounded-[14px] border border-white/10 bg-[#111115] p-4 flex flex-col gap-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-3">
                <div>
                  <h3 className="m-0 text-[13px] font-semibold text-[#f4f4f5]">
                    Newsletter Popup Settings
                  </h3>
                  <p className="m-0 mt-0.5 text-[11.5px] text-[#8e8e98]">
                    Control auto-delay popup timing and copy across public pages.
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  {configSavedMsg && (
                    <span className="text-[11.5px] font-mono text-[#4ade80]">
                      {configSavedMsg}
                    </span>
                  )}
                  <button
                    type="submit"
                    disabled={savingConfig}
                    className="h-8 px-3.5 rounded-[8px] bg-[#facc15] text-[#111] text-[12px] font-semibold cursor-pointer hover:bg-[#fde047] disabled:opacity-60"
                  >
                    {savingConfig ? "Saving..." : "Save Config"}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                <label className="flex items-center justify-between rounded-[10px] border border-white/10 bg-[#18181d] px-3.5 py-2.5 cursor-pointer">
                  <span className="text-[12.5px] text-[#e4e4e7]">
                    Auto-delay popup
                  </span>
                  <input
                    type="checkbox"
                    checked={popupConfig.enabled}
                    onChange={(e) =>
                      setPopupConfig((c) => ({
                        ...c,
                        enabled: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-[#facc15]"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-mono text-[#8e8e98]">
                    Popup Delay (seconds)
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    step={0.5}
                    value={Number((popupConfig.delayMs / 1000).toFixed(1))}
                    onChange={(e) => {
                      const sec = Number(e.target.value);
                      if (Number.isFinite(sec)) {
                        setPopupConfig((c) => ({
                          ...c,
                          delayMs: Math.max(0, Math.min(60000, Math.round(sec * 1000))),
                        }));
                      }
                    }}
                    className="h-9 rounded-[8px] border border-white/10 bg-[#18181d] px-3 text-[12.5px] font-mono text-white focus:border-[#facc15] focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-mono text-[#8e8e98]">
                    Dismiss Cooldown (hours)
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={720}
                    value={popupConfig.cooldownHours}
                    onChange={(e) => {
                      const hrs = Number(e.target.value);
                      if (Number.isFinite(hrs)) {
                        setPopupConfig((c) => ({
                          ...c,
                          cooldownHours: Math.max(0, Math.min(720, Math.round(hrs))),
                        }));
                      }
                    }}
                    className="h-9 rounded-[8px] border border-white/10 bg-[#18181d] px-3 text-[12.5px] font-mono text-white focus:border-[#facc15] focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-mono text-[#8e8e98]">
                    Popup Title
                  </span>
                  <input
                    type="text"
                    maxLength={120}
                    value={popupConfig.title}
                    onChange={(e) =>
                      setPopupConfig((c) => ({ ...c, title: e.target.value }))
                    }
                    className="h-9 rounded-[8px] border border-white/10 bg-[#18181d] px-3 text-[12.5px] text-white focus:border-[#facc15] focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-mono text-[#8e8e98]">
                    Popup Subtitle
                  </span>
                  <input
                    type="text"
                    maxLength={240}
                    value={popupConfig.subtitle}
                    onChange={(e) =>
                      setPopupConfig((c) => ({
                        ...c,
                        subtitle: e.target.value,
                      }))
                    }
                    className="h-9 rounded-[8px] border border-white/10 bg-[#18181d] px-3 text-[12.5px] text-white focus:border-[#facc15] focus:outline-none"
                  />
                </label>
              </div>
            </form>

            <div className="rounded-[14px] border border-white/10 bg-[#111115] overflow-hidden">
            <div className="px-4 py-3 border-b border-white/[0.07] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="text-[13px] font-semibold text-[#f4f4f5]">
                  Subscribers ({filteredSubscribers.length})
                </span>
                <span className="text-[11.5px] font-mono text-[#8e8e98]">
                  {newsletter.storage === "appwrite"
                    ? "Appwrite Table Connected"
                    : newsletter.configured
                      ? "Appwrite error — memory fallback"
                      : "In-memory fallback"}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-[220px]">
                  <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#71717a]" />
                  <input
                    type="text"
                    value={subscriberQuery}
                    onChange={(e) => setSubscriberQuery(e.target.value)}
                    placeholder="Search email or role..."
                    className="w-full h-8 rounded-[8px] border border-white/10 bg-[#18181d] pl-8 pr-3 text-[12px] text-white placeholder:text-[#71717a] focus:border-[#facc15] focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  disabled={newsletter.subscribers.length === 0}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-[8px] border border-[rgba(250,204,21,0.35)] bg-[rgba(250,204,21,0.1)] text-[#fde047] text-[12px] font-medium cursor-pointer hover:bg-[rgba(250,204,21,0.18)] disabled:opacity-40"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-[12.5px]">
                <thead>
                  <tr className="border-b border-white/[0.07] text-[#71717a] text-left">
                    <th className="px-4 py-2.5 font-medium">Subscribed</th>
                    <th className="px-4 py-2.5 font-medium">Email</th>
                    <th className="px-4 py-2.5 font-medium">Role</th>
                    <th className="px-4 py-2.5 font-medium">Note</th>
                    <th className="px-4 py-2.5 font-medium">Source Page</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSubscribers.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-4 py-10 text-center text-[#71717a]"
                      >
                        No newsletter subscribers found.
                      </td>
                    </tr>
                  ) : (
                    filteredSubscribers.map((sub) => (
                      <tr
                        key={sub.id}
                        className="border-b border-white/[0.04] last:border-b-0 hover:bg-white/[0.02]"
                      >
                        <td
                          className="px-4 py-2.5 font-mono text-[#71717a] whitespace-nowrap"
                          suppressHydrationWarning
                        >
                          {mounted
                            ? new Date(sub.ts).toLocaleString()
                            : formatUtcDateTime(sub.ts)}
                        </td>
                        <td className="px-4 py-2.5 font-mono text-[#facc15]">
                          {sub.email}
                        </td>
                        <td className="px-4 py-2.5 text-[#d4d4d8]">
                          {sub.role ? (
                            <span className="inline-flex rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] font-mono">
                              {sub.role}
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="px-4 py-2.5 text-[#a1a1aa] max-w-[260px] truncate">
                          {sub.note || "—"}
                        </td>
                        <td className="px-4 py-2.5 font-mono text-[#a1a1aa]">
                          {sub.sourcePath}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
          </div>
        )}
      </main>
    </div>
  );
}
