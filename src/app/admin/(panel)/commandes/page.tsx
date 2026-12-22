import { Suspense } from "react";
import AdminCommandes from "@/components/admin/pages/AdminCommandes";

export default function Page() {
  return (
    <Suspense>
      <AdminCommandes />
    </Suspense>
  );
}
