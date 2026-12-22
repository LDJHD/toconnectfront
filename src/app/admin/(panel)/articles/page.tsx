import { Suspense } from "react";
import AdminArticles from "@/components/admin/pages/AdminArticles";

export default function Page() {
  return (
    <Suspense>
      <AdminArticles />
    </Suspense>
  );
}
