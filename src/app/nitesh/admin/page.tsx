import AdminDashboard from "@/components/admin/AdminDashboard";

// /nitesh/admin — the content editor. The parent layout has already verified
// the session, so we just render the dashboard.
export default function AdminPage() {
  return <AdminDashboard />;
}
