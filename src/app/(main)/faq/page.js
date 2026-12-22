import Breadcrumb from "@/components/breadcrumb/Breadcrumb";
import Faq from "@/components/faq/Faq";

export const metadata = { title: "Questions fréquentes" };

export default function Page() {
  return (
    <>
      <Breadcrumb title="Questions fréquentes" subtitle="Abonnements, commandes, livraison et fidélité : tout ce qu'il faut savoir." />
      <Faq />
    </>
  );
}
