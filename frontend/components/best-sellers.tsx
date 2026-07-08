"use client"

import Image from "next/image"
import { ShoppingBag } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"
import { useCart } from "@/lib/cartStore"

interface Product {
  id: string
  title: string
  price: number
  imageUrl: string | null
  collectionTag: string | null
}

const FALLBACK: Product[] = [
  {
    id: "d4-bts-notebook-001",
    title: "Minimalist Matte Notebook // Dot Grid",
    price: 1800,
    imageUrl: "https://images.unsplash.com/photo-1517842645767-c639042777db?q=80&w=600",
    collectionTag: "Paper Goods",
  },
  {
    id: "d4-bts-bottle-001",
    title: "Insulated Water Bottle // 24hr Cold",
    price: 3200,
    imageUrl: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?q=80&w=600",
    collectionTag: "Hydration",
  },
  {
    id: "d4-bts-sleeve-001",
    title: "Premium Laptop Sleeve // Felt & Vegan Leather",
    price: 4200,
    imageUrl: "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?q=80&w=600",
    collectionTag: "Carry",
  },
  {
    id: "d4-bts-backpack-001",
    title: "Sleek Backpack // All-Day Commuter",
    price: 6800,
    imageUrl: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=600",
    collectionTag: "Carry",
  },
]

function formatPrice(cents: number) {
  return `$${(cents / 100).toFixed(2)}`
}

export function BestSellers() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const { addToCart } = useCart()

  useEffect(() => {
    fetch("http://localhost:8080/api/products/collection?type=BACK_TO_SCHOOL")
      .then((res) => { if (!res.ok) throw new Error(); return res.json() })
      .then((data) => {
        const items: Product[] = data.products ?? data
        setProducts(items.length > 0 ? items : FALLBACK)
        setLoading(false)
      })
      .catch(() => {
        setProducts(FALLBACK)
        setLoading(false)
      })
  }, [])

  if (loading) {
    return (
      <section className="bg-secondary/60 py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <div className="mx-auto h-8 w-48 animate-pulse rounded-sm bg-secondary" />
            <div className="mx-auto mt-4 h-4 w-72 animate-pulse rounded-sm bg-secondary" />
          </div>
          <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex flex-col">
                <div className="aspect-square animate-pulse rounded-3xl bg-secondary" />
                <div className="mt-4 h-4 animate-pulse rounded-sm bg-secondary" />
                <div className="mt-2 h-3 w-1/2 animate-pulse rounded-sm bg-secondary" />
              </div>
            ))}
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="bg-secondary/60 py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance font-serif text-4xl tracking-tight text-foreground md:text-5xl">
            Back to School Picks
          </h2>
          <p className="mx-auto mt-4 max-w-md text-pretty leading-relaxed text-muted-foreground">
            The semester starter kit. Limited print run — order before the drop closes.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-6 lg:grid-cols-4">
          {products.map((product) => (
            <article key={product.id} className="group flex flex-col text-center">
              <div className="relative aspect-square overflow-hidden rounded-3xl bg-card">
                <span className="absolute left-4 top-4 z-10 rounded-full bg-background/90 px-3 py-1 text-xs font-medium tracking-wide uppercase text-foreground">
                  {product.collectionTag}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Add ${product.title} to cart`}
                  onClick={() =>
                    addToCart({
                      id: product.id,
                      name: product.title,
                      price: product.price,
                      image: product.imageUrl ?? "",
                      tag: product.collectionTag ?? "Back to School",
                    })
                  }
                  className="absolute right-3 top-3 z-10 rounded-full bg-background/90 text-foreground hover:bg-background"
                >
                  <ShoppingBag className="size-4" />
                </Button>
                {product.imageUrl ? (
                  <Image
                    src={product.imageUrl}
                    alt={product.title}
                    fill
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-xs tracking-widest uppercase text-muted-foreground">No image</span>
                  </div>
                )}
              </div>
              <h3 className="mt-4 font-medium tracking-tight text-foreground">{product.title}</h3>
              <p className="mt-1 font-mono text-sm text-muted-foreground">{formatPrice(product.price)}</p>
            </article>
          ))}
        </div>

        <div className="mt-12 flex justify-center">
          <a
            href="/collection/back-to-school"
            className="inline-flex items-center border border-border px-8 py-3 text-xs font-medium tracking-widest uppercase text-foreground transition-colors hover:bg-foreground hover:text-background"
          >
            View full school collection
          </a>
        </div>
      </div>
    </section>
  )
}
