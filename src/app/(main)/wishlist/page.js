import Breadcrumb from "@/components/breadcrumb/Breadcrumb";
import Wishlist from "@/components/wishlist/Wishlist";

export const metadata = { title: "Mes favoris" };

export default function Page() {
  return (
    <>
      <Breadcrumb title="Mes favoris" />
      <Wishlist />
    </>
  );
}
