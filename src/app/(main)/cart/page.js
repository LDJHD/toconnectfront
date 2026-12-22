import Cart from "@/components/cart/Cart";
import Breadcrumb from "@/components/breadcrumb/Breadcrumb";

export const metadata = { title: "Mon panier" };

export default function Page() {
  return (
    <>
      <Breadcrumb title="Mon panier" />
      <Cart />
    </>
  );
}
