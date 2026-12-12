import { redirect } from "next/navigation";
import { FaqAdminDashboard } from "@/components/FaqAdminDashboard";
import { hasFaqAdminSession } from "@/lib/faq-admin-auth";

export const dynamic = "force-dynamic";

export default async function FaqAdminPage() {
  if (!(await hasFaqAdminSession())) redirect("/admin/login");
  return <FaqAdminDashboard />;
}
