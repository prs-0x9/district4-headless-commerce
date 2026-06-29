import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import CheckoutClient from "@/components/checkout/CheckoutClient";

export const metadata = { title: "CHECKOUT — DISTRICT 4" };

// searchParams is a Promise in Next.js 15+
export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ productId?: string; variantId?: string; qty?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="min-h-screen bg-black text-white">
      <Nav />
      <CheckoutClient
        productId={params.productId ?? ""}
        variantId={params.variantId ?? ""}
        quantity={Math.max(1, parseInt(params.qty ?? "1", 10))}
      />
      <Footer />
    </main>
  );
}
