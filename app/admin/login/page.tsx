import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerAdminSession } from "@/lib/admin-auth";
import { AdminLoginClient } from "@/components/admin/AdminLoginClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Login",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const session = await getServerAdminSession();
  if (session.authenticated) {
    redirect("/admin");
  }
  return <AdminLoginClient />;
}
