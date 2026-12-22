import { Suspense } from "react";
import AdminUtilisateurs from "@/components/admin/pages/AdminUtilisateurs";

export default function Page() {
  return (
    <Suspense>
      <AdminUtilisateurs />
    </Suspense>
  );
}
