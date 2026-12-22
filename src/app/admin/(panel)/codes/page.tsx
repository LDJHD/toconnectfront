import { Suspense } from "react";
import AdminCodes from "@/components/admin/pages/AdminCodes";

export default function Page() {
  return (
    <Suspense>
      <AdminCodes />
    </Suspense>
  );
}
