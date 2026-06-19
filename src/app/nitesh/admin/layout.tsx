import type { Metadata } from "next";
import { getSession } from "@/lib/admin-auth";
import AdminLogin from "@/components/admin/AdminLogin";

export const runtime = "nodejs";

// Never index the admin and don't follow links out of it. There is also no
// link to this route anywhere on the site — it's reachable only by typing it.
export const metadata: Metadata = {
  title: "niteshOS · Admin",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  // Gate everything under /nitesh/admin behind the session cookie. The login
  // form is shown in place of the dashboard until authenticated.
  if (!getSession().valid) return <AdminLogin />;
  return <>{children}</>;
}
