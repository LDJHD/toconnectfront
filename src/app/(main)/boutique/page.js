import { Suspense } from "react";
import ShopPage from "@/components/site/ShopPage";

export const metadata = { title: "Boutique en ligne", description: "Supermarché, mode, chaussures, cosmétiques, restauration : commandez en ligne et faites-vous livrer." };

export default function Page() {
  return (
    <Suspense>
      <ShopPage />
    </Suspense>
  );
}
