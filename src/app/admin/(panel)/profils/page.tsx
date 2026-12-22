import { Suspense } from "react";
import AdminProfils from "@/components/admin/pages/AdminProfils";

export default function Page() {
  return (
    <Suspense>
      <AdminProfils />
    </Suspense>
  );
}
