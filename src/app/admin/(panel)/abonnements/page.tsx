import { Suspense } from "react";
import AdminAbonnements from "@/components/admin/pages/AdminAbonnements";

export default function Page() {
  return (
    <Suspense>
      <AdminAbonnements />
    </Suspense>
  );
}
