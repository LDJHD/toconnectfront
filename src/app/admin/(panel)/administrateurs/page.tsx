import { Suspense } from "react";
import AdminAdministrateurs from "@/components/admin/pages/AdminAdministrateurs";

export default function Page() {
  return (
    <Suspense>
      <AdminAdministrateurs />
    </Suspense>
  );
}
