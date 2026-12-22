import { Suspense } from "react";
import AdminFormules from "@/components/admin/pages/AdminFormules";

export default function Page() {
  return (
    <Suspense>
      <AdminFormules />
    </Suspense>
  );
}
