import { Suspense } from "react";
import AdminCategories from "@/components/admin/pages/AdminCategories";

export default function Page() {
  return (
    <Suspense>
      <AdminCategories />
    </Suspense>
  );
}
