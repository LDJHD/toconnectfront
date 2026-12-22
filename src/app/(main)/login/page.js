import { Suspense } from "react";
import LoginPage from "@/components/login/LoginPage";

export const metadata = { title: "Connexion" };

export default function Page() {
  return (
    <Suspense>
      <LoginPage />
    </Suspense>
  );
}
