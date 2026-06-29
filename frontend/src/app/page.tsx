import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import ProductGrid from "@/components/ProductGrid";
import Footer from "@/components/Footer";
import { getProducts } from "@/lib/api";

export default async function Home() {
  const { products, total } = await getProducts();

  return (
    <main className="min-h-screen bg-black text-white">
      <Nav />
      <Hero />
      <ProductGrid products={products} total={total} />
      <Footer />
    </main>
  );
}
