import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import CheckoutClient from "@/components/checkout/CheckoutClient";

export const metadata = { title: "CHECKOUT — DISTRICT 4" };

export default function CheckoutPage() {
  return (
    <main className="min-h-screen bg-black text-white">
      <Nav />
      <CheckoutClient />
      <Footer />
    </main>
  );
}
