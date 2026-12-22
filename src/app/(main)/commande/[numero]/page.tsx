import OrderView from "@/components/order-page/OrderView";

export const metadata = { title: "Ma commande", robots: { index: false } };

export default async function Page({ params }: { params: Promise<{ numero: string }> }) {
  return <OrderView numero={decodeURIComponent((await params).numero)} />;
}
