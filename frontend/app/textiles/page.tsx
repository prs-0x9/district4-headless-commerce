"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { useCart } from "@/lib/cartStore"

interface Product {
  id: string
  title: string
  price: number
  imageUrl: string | null
  collectionTag: string | null
}

const FALLBACK: Product[] = [
  { id: "f1", title: "Spire Premium Tactical Blanket", price: 12000, imageUrl: "https://images.unsplash.com/photo-1608248597481-496100c8c836?q=80&w=600", collectionTag: "Heavyweight" },
  { id: "f2", title: "Studio Desk Mat // Extended Minimalist", price: 3800, imageUrl: "https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?q=80&w=600", collectionTag: "Desk Setup" },
  { id: "f3", title: "Onyx Throw // Monochrome Grid", price: 9500, imageUrl: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?q=80&w=600", collectionTag: "Heavyweight" },
  { id: "f4", title: "Studio Canvas // Spire Blueprint", price: 7800, imageUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=600", collectionTag: "Canvas" },
]

function formatPrice(cents: number) {
  return `$${(cents / 100).toFixed(2)}`
}

export default function TextilesPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState(false)
  const { addToCart } = useCart()

  useEffect(() => {
    fetch("http://localhost:8080/api/products")
      .then((res) => { if (!res.ok) throw new Error(); return res.json() })
      .then((data) => {
        const all: Product[] = data.products ?? data
        const textiles = all.filter((p) =>
          /heavyweight|textile|blanket|canvas|desk|mat|throw|setup/i.test(p.collectionTag ?? "")
        )
        setProducts(textiles.length > 0 ? textiles : FALLBACK)
        setLoading(false)
      })
      .catch(() => {
        setProducts(FALLBACK)
        setFetchError(true)
        setLoading(false)
      })
  }, [])

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main>
        <section className="mx-auto max-w-7xl px-4 py-16">
          <div className="mb-12 text-center">
            <p className="text-xs font-medium tracking-widest uppercase text-muted-foreground">
              Heavyweight Goods
            </p>
            <h1 className="mt-3 font-serif text-4xl tracking-tight text-foreground md:text-5xl">
              Premium Textiles
            </h1>
            <p className="mx-auto mt-4 max-w-md text-pretty leading-relaxed text-muted-foreground">
              100% premium woven goods and lifestyle pieces. Drop-shipped direct from production.
            </p>
          </div>

          {fetchError && (
            <div className="mb-10 border border-border bg-secondary/30 px-4 py-3 text-center text-xs font-medium tracking-widest uppercase text-muted-foreground">
              Displaying our signature collection items
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-2 gap-6 md:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex flex-col">
                  <div className="aspect-square animate-pulse bg-secondary/60" />
                  <div className="mt-3 space-y-2">
                    <div className="h-3 animate-pulse rounded-sm bg-secondary/60" />
                    <div className="h-3 w-1/2 animate-pulse rounded-sm bg-secondary/60" />
                    <div className="mt-2 h-8 animate-pulse rounded-sm bg-secondary/60" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-6 md:grid-cols-3">
              {products.map((product) => (
                <article key={product.id} className="group flex flex-col">
                  <div className="relative aspect-square overflow-hidden bg-secondary/40">
                    <span className="absolute left-3 top-3 z-10 bg-background/90 px-2.5 py-1 text-[10px] font-medium tracking-wide uppercase text-foreground">
                      {product.collectionTag ?? "Textile"}
                    </span>
                    {product.imageUrl ? (
                      <Image
                        src={product.imageUrl}
                        alt={product.title}
                        fill
                        sizes="(max-width: 768px) 50vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-xs tracking-widest uppercase text-muted-foreground">No image</span>
                      </div>
                    )}
                  </div>
                  <div className="mt-3 space-y-1">
                    <h2 className="text-sm font-medium leading-snug text-foreground">{product.title}</h2>
                    <p className="font-mono text-sm text-muted-foreground">{formatPrice(product.price)}</p>
                    <button
                      type="button"
                      onClick={() =>
                        addToCart({
                          id: product.id,
                          name: product.title,
                          price: product.price,
                          image: product.imageUrl ?? "",
                          tag: product.collectionTag ?? "Textile",
                        })
                      }
                      className="mt-2 w-full border border-border py-2 text-xs font-medium tracking-widest uppercase text-foreground transition-colors hover:bg-foreground hover:text-background"
                    >
                      Add to Cart
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  )
}
