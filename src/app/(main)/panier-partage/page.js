import { Suspense } from "react";
import CartPreview from "@/components/cart/CartPreview";
import Breadcrumb from "@/components/breadcrumb/Breadcrumb";

export const metadata = { title: "Panier partagé" };

export default function Page() {
  return (
    <>
      <Breadcrumb title="Panier partagé" />
      <Suspense>
        <CartPreview />
      </Suspense>
    </>
  );
}
