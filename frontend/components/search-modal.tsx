"use client"

import { useEffect, useRef, useState } from "react"
import { X, Search } from "lucide-react"
import { apiFetch } from "@/lib/api"
import { formatPrice } from "@/lib/utils"

interface Product {
  id: string
  title: string
  price: number
  collectionTag: string | null
  collectionType: string | null
}

const TYPE_SLUG: Record<string, string> = {
  BACK_TO_SCHOOL: "back-to-school",
  VIRAL_TRENDS: "viral-drops",
  CORE_ESSENTIALS: "essentials",
}

interface Props {
  open: boolean
  onClose: () => void
}

export function SearchModal({ open, onClose }: Props) {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<Product[]>([])
  const [allProducts, setAllProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  // Fetch full catalog once on first open
  useEffect(() => {
    if (!open || allProducts.length > 0) return
    setLoading(true)
    apiFetch("/api/products")
      .then((r) => { if (!r.ok) throw new Error(); return r.json() })
      .then((data) => {
        setAllProducts(data.products ?? data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [open, allProducts.length])

  // Client-side filter on every keystroke
  useEffect(() => {
    if (!query.trim()) {
      setResults([])
      return
    }
    const q = query.toLowerCase()
    setResults(
      allProducts.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          (p.collectionTag ?? "").toLowerCase().includes(q) ||
          (p.collectionType ?? "").toLowerCase().includes(q)
      )
    )
  }, [query, allProducts])

  // Focus input when modal opens; reset query on close
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50)
    } else {
      setQuery("")
      setResults([])
    }
  }, [open])

  // Escape key closes modal
  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col bg-background/95 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Search"
    >
      {/* Header bar */}
      <div className="flex items-center border-b border-border px-4 py-4 md:px-8">
        <Search className="mr-3 size-5 shrink-0 text-muted-foreground" />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search seasonal products or active drops…"
          className="flex-1 bg-transparent text-base text-foreground placeholder:text-muted-foreground outline-none md:text-lg"
        />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close search"
          className="ml-4 text-muted-foreground transition-colors hover:text-foreground"
        >
          <X className="size-5" />
        </button>
      </div>

      {/* Results area */}
      <div className="flex-1 overflow-y-auto px-4 py-6 md:px-8">
        {loading && (
          <p className="text-center text-xs font-medium tracking-widest uppercase text-muted-foreground">
            Loading catalog…
          </p>
        )}

        {!loading && query.trim() === "" && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <p className="text-xs font-medium tracking-widest uppercase text-muted-foreground">
              Start typing to search products
            </p>
          </div>
        )}

        {!loading && query.trim() !== "" && results.length === 0 && (
          <p className="py-20 text-center text-xs font-medium tracking-widest uppercase text-muted-foreground">
            No results for &ldquo;{query}&rdquo;
          </p>
        )}

        {results.length > 0 && (
          <ul className="mx-auto max-w-2xl divide-y divide-border">
            {results.map((product) => {
              const slug = product.collectionType ? TYPE_SLUG[product.collectionType] : null
              const href = slug ? `/collection/${slug}` : "/"
              return (
                <li key={product.id}>
                  <a
                    href={href}
                    onClick={onClose}
                    className="flex items-center justify-between py-4 transition-opacity hover:opacity-70"
                  >
                    <div>
                      <p className="text-sm font-medium text-foreground">{product.title}</p>
                      {product.collectionTag && (
                        <p className="mt-0.5 text-[10px] font-medium tracking-widest uppercase text-muted-foreground">
                          {product.collectionTag}
                        </p>
                      )}
                    </div>
                    <span className="ml-4 shrink-0 font-mono text-sm text-muted-foreground">
                      {formatPrice(product.price)}
                    </span>
                  </a>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
