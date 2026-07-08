"use client"

import Image from "next/image"
import { X, Minus, Plus, Trash2 } from "lucide-react"
import { useCart } from "@/lib/cartStore"

function fmt(cents: number) {
  return `$${(cents / 100).toFixed(2)}`
}

export function CartDrawer() {
  const { items, isOpen, closeCart, removeFromCart, updateQuantity, subtotal } = useCart()
  const totalQty = items.reduce((s, i) => s + i.quantity, 0)

  return (
    <>
      <div
        aria-hidden
        onClick={closeCart}
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity duration-300 ${
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      />

      <aside
        aria-label="Shopping cart"
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-sm flex-col bg-background shadow-2xl transition-transform duration-300 ease-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-border px-6 py-5">
          <p className="text-xs font-medium tracking-widest uppercase text-foreground">
            Cart{totalQty > 0 ? ` (${totalQty})` : ""}
          </p>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close cart"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            <X className="size-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6">
            <p className="text-sm text-muted-foreground">Your cart is empty.</p>
            <a
              href="/collection/viral-drops"
              onClick={closeCart}
              className="text-xs font-medium tracking-widest uppercase text-foreground underline underline-offset-4 transition-opacity hover:opacity-60"
            >
              Browse collections
            </a>
          </div>
        ) : (
          <>
            <ul className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
              {items.map((item) => (
                <li key={item.id} className="flex gap-4">
                  <div className="relative size-20 shrink-0 overflow-hidden bg-secondary/40">
                    {item.image ? (
                      <Image src={item.image} alt={item.name} fill sizes="80px" className="object-cover" />
                    ) : (
                      <div className="size-full bg-muted" />
                    )}
                  </div>

                  <div className="flex flex-1 flex-col gap-1">
                    <p className="text-sm font-medium leading-snug text-foreground">{item.name}</p>
                    <p className="font-mono text-xs text-muted-foreground">{fmt(item.price)}</p>

                    <div className="mt-auto flex items-center justify-between">
                      <div className="flex items-center border border-border">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="flex size-7 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
                        >
                          <Minus className="size-3" />
                        </button>
                        <span className="w-8 text-center text-sm tabular-nums text-foreground">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="flex size-7 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
                        >
                          <Plus className="size-3" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="text-muted-foreground transition-colors hover:text-foreground"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="space-y-4 border-t border-border px-6 py-6">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-mono font-medium text-foreground">{fmt(subtotal)}</span>
              </div>
              <a
                href="/checkout"
                onClick={closeCart}
                className="block w-full bg-foreground py-4 text-center text-xs font-medium tracking-widest uppercase text-background transition-opacity hover:opacity-80"
              >
                Proceed to Checkout
              </a>
            </div>
          </>
        )}
      </aside>
    </>
  )
}
