import Breadcrumb from "@/components/breadcrumb/Breadcrumb";
import TrackOrder from "@/components/track-order/TrackOrder";

export const metadata = { title: "Suivre ma commande" };

export default function Page() {
  return (
    <>
      <Breadcrumb title="Suivre ma commande" subtitle="Entrez le numéro reçu lors de votre commande" />
      <TrackOrder />
    </>
  );
}
