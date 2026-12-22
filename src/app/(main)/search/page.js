import { Suspense } from "react";
import ShopPage from "@/components/site/ShopPage";

export const metadata = { title: "Recherche" };

export default function Page() {
  return (
    <Suspense>
      <ShopPage />
    </Suspense>
  );
}
