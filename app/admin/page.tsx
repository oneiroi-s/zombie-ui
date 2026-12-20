import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerAdminSession } from "@/lib/admin-auth";
import { getAnalyticsSummary } from "@/lib/analytics-store";
import {
  getNewsletterPopupConfig,
  getNewsletterSummary,
} from "@/lib/newsletter-store";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Analytics",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const session = await getServerAdminSession();
  if (!session.authenticated || !session.email) {
    redirect("/admin/login");
  }

  const [initialData, initialNewsletter] = await Promise.all([
    getAnalyticsSummary(),
    getNewsletterSummary(),
  ]);
  const initialPopupConfig = getNewsletterPopupConfig();
  return (
    <AdminDashboardClient
      email={session.email}
      initialData={initialData}
      initialNewsletter={initialNewsletter}
      initialPopupConfig={initialPopupConfig}
    />
  );
}
