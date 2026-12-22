import { Suspense } from "react";
import ProductDetail from "@/components/site/ProductDetail";

export const metadata = { title: "Produit" };

export default function Page() {
  return (
    <Suspense>
      <ProductDetail />
    </Suspense>
  );
}
