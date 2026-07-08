"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { notFound, useParams } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { useCart } from "@/lib/cartStore"

interface Product {
  id: string
  title: string
  price: number
  imageUrl: string | null
  collectionTag: string | null
  collectionType: string | null
}

interface CollectionMeta {
  type: string
  eyebrow: string
  title: string
  blurb: string
}

const COLLECTIONS: Record<string, CollectionMeta> = {
  "back-to-school": {
    type: "BACK_TO_SCHOOL",
    eyebrow: "Seasonal Drop",
    title: "Back to School -  The Late Summer Drop",
    blurb: "Desk-ready gear for the new semester. Notebooks, bottles, sleeves, and carry — printed on demand, shipped direct.",
  },
  "viral-drops": {
    type: "VIRAL_TRENDS",
    eyebrow: "Trending Now",
    title: "Viral Drops - The Moment Series",
    blurb: "Limited pieces built around the internet's current obsession. When the moment passes, so does the drop.",
  },
  essentials: {
    type: "CORE_ESSENTIALS",
    eyebrow: "Always On",
    title: "Essentials - The Core Collection",
    blurb: "The everyday line-up that never rotates out. Mugs, organizers, and carry staples restocked year-round.",
  },
}

function formatPrice(cents: number) {
  return `$${(cents / 100).toFixed(2)}`
}

export default function CollectionPage() {
  const { type } = useParams<{ type: string }>()
  const meta = COLLECTIONS[type]

  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState(false)
  const { addToCart } = useCart()

  useEffect(() => {
    if (!meta) return
    setLoading(true)
    setFetchError(false)
    fetch("http://localhost:8080/api/products/collection?type=" + meta.type)
      .then((res) => { if (!res.ok) throw new Error(); return res.json() })
      .then((data) => {
        setProducts(data.products ?? data)
        setLoading(false)
      })
      .catch(() => {
        setProducts([])
        setFetchError(true)
        setLoading(false)
      })
  }, [meta])

  if (!meta) notFound()

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main>
        <section className="mx-auto max-w-7xl px-4 py-16">
          <div className="mb-12 text-center">
            <p className="text-xs font-medium tracking-widest uppercase text-muted-foreground">
              {meta.eyebrow}
            </p>
            <h1 className="mt-3 text-balance font-serif text-4xl tracking-tight text-foreground md:text-5xl">
              {meta.title}
            </h1>
            <p className="mx-auto mt-4 max-w-md text-pretty leading-relaxed text-muted-foreground">
              {meta.blurb}
            </p>
          </div>

          {fetchError && (
            <div className="mb-10 border border-border bg-secondary/30 px-4 py-3 text-center text-xs font-medium tracking-widest uppercase text-muted-foreground">
              The drop feed is offline — check back shortly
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
          ) : products.length === 0 && !fetchError ? (
            <p className="py-16 text-center text-xs font-medium tracking-widest uppercase text-muted-foreground">
              This drop has ended — new pieces landing soon
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-6 md:grid-cols-3">
              {products.map((product) => (
                <article key={product.id} className="group flex flex-col">
                  <div className="relative aspect-square overflow-hidden bg-secondary/40">
                    <span className="absolute left-3 top-3 z-10 bg-background/90 px-2.5 py-1 text-[10px] font-medium tracking-wide uppercase text-foreground">
                      {product.collectionTag ?? meta.eyebrow}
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
                          tag: product.collectionTag ?? meta.eyebrow,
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
