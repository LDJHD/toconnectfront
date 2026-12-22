import { Suspense } from "react";
import AdminNotifications from "@/components/admin/pages/AdminNotifications";

export default function Page() {
  return (
    <Suspense>
      <AdminNotifications />
    </Suspense>
  );
}
