import { Suspense } from "react";
import AdminDashboard from "@/components/admin/pages/AdminDashboard";

export default function Page() {
  return (
    <Suspense>
      <AdminDashboard />
    </Suspense>
  );
}
