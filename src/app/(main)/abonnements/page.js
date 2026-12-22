import { Suspense } from "react";
import AbonnementsPage from "@/components/subscriptions/AbonnementsPage";

export const metadata = { title: "Abonnements streaming", description: "Netflix, Prime Video, Spotify et plus à prix réduit, accès immédiat." };

export default function Page() {
  return (
    <Suspense>
      <AbonnementsPage />
    </Suspense>
  );
}
