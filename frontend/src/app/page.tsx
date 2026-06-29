import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import ProductGrid from "@/components/ProductGrid";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main className="min-h-screen bg-void text-white">
      <Nav />
      <Hero />
      <ProductGrid />
      <Footer />
    </main>
  );
}
