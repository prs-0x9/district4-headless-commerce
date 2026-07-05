"use client"

import Image from "next/image"
import { ShoppingBag } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"
import { useCart } from "@/lib/cartStore"

// Interface matching your Spring Boot backend product model structure
interface Product {
  id?: number
  name: string
  tag: string
  price: string
  image: string
}

// Highly available premium visual placeholders to fall back on if backend images are missing
const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1586495777744-4413f21062fa?q=80&w=600", // Phone Case mockup replacement
  "https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?q=80&w=600", // Premium watch/accessory texture
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=600", // Lifestyle minimal white speaker
  "https://images.unsplash.com/photo-1608248597481-496100c8c836?q=80&w=600"  // Deep charcoal textile backdrop
]

function parseCents(price: string): number {
  return Math.round(parseFloat(price.replace(/[^0-9.]/g, "")) * 100)
}

export function BestSellers() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const { addToCart } = useCart()

  useEffect(() => {
    // Fetches live items directly from your local Spring Boot API port
    fetch("http://localhost:8080/api/products")
      .then((res) => {
        if (!res.ok) throw new Error("Network response was not ok")
        return res.json()
      })
      .then((data) => {
        // If your database is populated, use it; otherwise, fallback to mock fields matching your inventory targets
        if (data && data.length > 0) {
          setProducts(data)
        } else {
          setProducts([
            { name: "Spire Tough Case // Concept 01", tag: "Tough Case", price: "$45", image: FALLBACK_IMAGES[0] },
            { name: "Spire Premium Tactical Blanket", tag: "Heavyweight", price: "$120", image: FALLBACK_IMAGES[3] },
            { name: "Studio Desk Mat // Extended Minimalist", tag: "Desk Setup", price: "$38", image: FALLBACK_IMAGES[1] },
            { name: "Onyx MagSafe Slim Wallet", tag: "MagSafe", price: "$55", image: FALLBACK_IMAGES[2] },
          ])
        }
        setLoading(false)
      })
      .catch((err) => {
        console.error("Failed to connect to Spring Boot backend, rendering placeholder layout items:", err)
        // Elegant front-end safe mode fallback so the storefront grid remains visually gorgeous
        setProducts([
          { name: "Spire Tough Case // Concept 01", tag: "Tough Case", price: "$45", image: FALLBACK_IMAGES[0] },
          { name: "Spire Premium Tactical Blanket", tag: "Heavyweight", price: "$120", image: FALLBACK_IMAGES[3] },
          { name: "Studio Desk Mat // Extended Minimalist", tag: "Desk Setup", price: "$38", image: FALLBACK_IMAGES[1] },
          { name: "Onyx MagSafe Slim Wallet", tag: "MagSafe", price: "$55", image: FALLBACK_IMAGES[2] },
        ])
        setLoading(false)
      })
  }, [])

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center bg-secondary/60">
        <span className="text-sm font-medium tracking-widest uppercase text-muted-foreground animate-pulse">Loading collection...</span>
      </div>
    )
  }

  return (
    <section className="bg-secondary/60 py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance font-serif text-4xl tracking-tight text-foreground md:text-5xl">
            Best sellers
          </h2>
          <p className="mx-auto mt-4 max-w-md text-pretty leading-relaxed text-muted-foreground">
            The pieces our community reaches for again and again.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-6 lg:grid-cols-4">
          {products.map((product, idx) => (
            <article key={product.name + idx} className="group flex flex-col text-center">
              <div className="relative aspect-square overflow-hidden rounded-3xl bg-card">
                <span className="absolute left-4 top-4 z-10 rounded-full bg-background/90 px-3 py-1 text-xs font-medium text-foreground tracking-wide uppercase">
                  {product.tag}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Add ${product.name} to cart`}
                  onClick={() =>
                    addToCart({
                      id: String(product.id ?? product.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")),
                      name: product.name,
                      price: parseCents(product.price),
                      image: product.image,
                      tag: product.tag,
                    })
                  }
                  className="absolute right-3 top-3 z-10 rounded-full bg-background/90 hover:bg-background text-foreground"
                >
                  <ShoppingBag className="size-4" />
                </Button>
                <Image
                  src={product.image || "/placeholder.svg"}
                  alt={product.name}
                  fill
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <h3 className="mt-4 font-medium text-foreground tracking-tight">{product.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground font-mono">{product.price}</p>
            </article>
          ))}
        </div>

        <div className="mt-12 flex justify-center">
          <Button size="lg" variant="outline" className="rounded-full px-8 tracking-wide font-medium">
            Shop all best sellers
          </Button>
        </div>
      </div>
    </section>
  )
}