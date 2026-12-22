import { Suspense } from "react";
import AdminComptes from "@/components/admin/pages/AdminComptes";

export default function Page() {
  return (
    <Suspense>
      <AdminComptes />
    </Suspense>
  );
}
