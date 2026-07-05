"use client"

import { useState } from "react"
import Image from "next/image"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { useCart } from "@/lib/cartStore"
import { useAuth } from "@/lib/authStore"

function fmt(cents: number) {
  return `$${(cents / 100).toFixed(2)}`
}

const TAX_RATE = 0.08
const FLAT_SHIPPING = 799
const FREE_SHIPPING_THRESHOLD = 10000

interface SuccessState {
  orderId: number
  trackingNumber: string
  totalAmount: number
}

const INPUT_CLS =
  "w-full border border-input bg-transparent px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart()
  const { session, hydrated } = useAuth()
  const [submitting, setSubmitting] = useState(false)
  const [orderError, setOrderError] = useState<string | null>(null)
  const [success, setSuccess] = useState<SuccessState | null>(null)

  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING
  const tax = Math.round(subtotal * TAX_RATE)
  const total = subtotal + shipping + tax

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setOrderError(null)
    setSubmitting(true)

    const fd = new FormData(e.currentTarget)
    const fullName = (fd.get("fullName") as string).trim()
    const email = (fd.get("email") as string).trim()
    const street = (fd.get("street") as string).trim()
    const city = (fd.get("city") as string).trim()
    const state = (fd.get("state") as string).trim()
    const zip = (fd.get("zip") as string).trim()

    const payload = {
      customerName: fullName,
      email,
      shippingAddress: `${street}, ${city}, ${state} ${zip}`,
      items: items.map((item) => ({
        productId: item.id,
        productName: item.name,
        quantity: item.quantity,
        price: item.price / 100,
      })),
    }

    try {
      const res = await fetch("http://localhost:8080/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error((body as { error?: string }).error ?? `Error ${res.status}`)
      }

      const data = await res.json() as {
        id: number
        totalAmount: number
      }

      clearCart()
      setSuccess({
        orderId: data.id,
        trackingNumber: `D4-${String(data.id).padStart(5, "0")}`,
        totalAmount: data.totalAmount,
      })
    } catch (err) {
      setOrderError(
        err instanceof Error ? err.message : "Something went wrong. Please try again."
      )
    } finally {
      setSubmitting(false)
    }
  }

  // ── Auth guard ───────────────────────────────────────────────────────────────
  if (!hydrated) return null

  if (!session) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Navbar />
        <main className="flex min-h-[70vh] flex-col items-center justify-center gap-6 px-4 text-center">
          <p className="text-xs font-medium tracking-widest uppercase text-muted-foreground">
            Sign in required
          </p>
          <h1 className="font-serif text-3xl tracking-tight text-foreground">
            Please sign in to checkout
          </h1>
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
            Create an account or sign in to complete your purchase and track your order.
          </p>
          <div className="flex gap-4">
            <a
              href="/login"
              className="bg-foreground px-8 py-3 text-xs font-medium tracking-widest uppercase text-background transition-opacity hover:opacity-80"
            >
              Sign in
            </a>
            <a
              href="/register"
              className="border border-foreground px-8 py-3 text-xs font-medium tracking-widest uppercase text-foreground transition-colors hover:bg-foreground hover:text-background"
            >
              Create account
            </a>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  // ── Inline success view ──────────────────────────────────────────────────────
  if (success) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Navbar />
        <main className="flex min-h-[65vh] flex-col items-center justify-center px-4 text-center">
          <p className="text-xs font-medium tracking-widest uppercase text-muted-foreground">
            Order Confirmed
          </p>
          <h1 className="mt-4 font-serif text-5xl tracking-tight text-foreground">
            Thank you.
          </h1>
          <p className="mx-auto mt-6 max-w-sm text-pretty leading-relaxed text-muted-foreground">
            Order Placed Successfully! Your tracking number is:
          </p>
          <p className="mt-3 font-mono text-2xl font-medium tracking-[0.2em] text-foreground">
            {success.trackingNumber}
          </p>
          <p className="mt-2 font-mono text-xs text-muted-foreground">
            Order #{success.orderId} · Total ${success.totalAmount.toFixed(2)}
          </p>
          <a
            href="/"
            className="mt-12 border border-foreground px-10 py-3 text-xs font-medium tracking-widest uppercase text-foreground transition-colors hover:bg-foreground hover:text-background"
          >
            Continue Shopping
          </a>
        </main>
        <Footer />
      </div>
    )
  }

  // ── Checkout form ────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-12 md:py-20">
        <div className="mb-12 text-center">
          <p className="text-xs font-medium tracking-widest uppercase text-muted-foreground">
            Secure Checkout
          </p>
          <h1 className="mt-3 font-serif text-3xl tracking-tight text-foreground md:text-4xl">
            Complete your order
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-12 lg:grid-cols-[1fr_380px]">

          {/* ── Left: Shipping + Payment ───────────────────────────── */}
          <div className="space-y-10">

            <section>
              <h2 className="text-xs font-medium tracking-widest uppercase text-foreground">
                Shipping Address
              </h2>
              <div className="mt-5 grid gap-4">
                <input
                  name="fullName"
                  type="text"
                  required
                  placeholder="Full Name"
                  autoComplete="name"
                  defaultValue={`${session.firstName} ${session.lastName}`}
                  className={INPUT_CLS}
                />
                <input
                  name="email"
                  type="email"
                  required
                  placeholder="Email Address (for order confirmation)"
                  autoComplete="email"
                  defaultValue={session.email}
                  className={INPUT_CLS}
                />
                <input
                  name="street"
                  type="text"
                  required
                  placeholder="Street Address"
                  autoComplete="street-address"
                  className={INPUT_CLS}
                />
                <div className="grid grid-cols-2 gap-4">
                  <input
                    name="city"
                    type="text"
                    required
                    placeholder="City"
                    autoComplete="address-level2"
                    className={INPUT_CLS}
                  />
                  <input
                    name="state"
                    type="text"
                    required
                    placeholder="State"
                    autoComplete="address-level1"
                    className={INPUT_CLS}
                  />
                </div>
                <input
                  name="zip"
                  type="text"
                  required
                  placeholder="ZIP Code"
                  autoComplete="postal-code"
                  pattern="[0-9]{5}(-[0-9]{4})?"
                  className={INPUT_CLS}
                />
              </div>
            </section>

            <div className="border-t border-border" />

            <section>
              <div className="flex items-baseline gap-3">
                <h2 className="text-xs font-medium tracking-widest uppercase text-foreground">
                  Payment
                </h2>
                <span className="text-xs text-muted-foreground">
                  — demo mode, no charges processed
                </span>
              </div>
              <div className="mt-5 grid gap-4">
                <input
                  name="cardNumber"
                  type="text"
                  placeholder="Card Number"
                  maxLength={19}
                  className={`${INPUT_CLS} font-mono tracking-widest placeholder:font-sans placeholder:tracking-normal`}
                />
                <div className="grid grid-cols-2 gap-4">
                  <input
                    name="expiry"
                    type="text"
                    placeholder="MM / YY"
                    maxLength={7}
                    className={`${INPUT_CLS} font-mono placeholder:font-sans`}
                  />
                  <input
                    name="cvv"
                    type="text"
                    placeholder="CVV"
                    maxLength={4}
                    className={`${INPUT_CLS} font-mono placeholder:font-sans`}
                  />
                </div>
              </div>
            </section>
          </div>

          {/* ── Right: Order Summary ───────────────────────────────── */}
          <aside className="h-fit border border-border p-6">
            <h2 className="text-xs font-medium tracking-widest uppercase text-foreground">
              Order Summary
            </h2>

            {items.length === 0 ? (
              <p className="mt-6 text-sm text-muted-foreground">Your cart is empty.</p>
            ) : (
              <ul className="mt-6 space-y-5">
                {items.map((item) => (
                  <li key={item.id} className="flex items-center gap-3">
                    <div className="relative size-14 shrink-0 overflow-hidden bg-secondary/40">
                      {item.image && (
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">
                        {item.name}
                      </p>
                      <p className="text-xs text-muted-foreground">Qty {item.quantity}</p>
                    </div>
                    <span className="shrink-0 font-mono text-sm text-foreground">
                      {fmt(item.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-6 space-y-2 border-t border-border pt-5 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span className="font-mono">{fmt(subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                <span className="font-mono">
                  {shipping === 0 ? "Free" : fmt(shipping)}
                </span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Tax (8%)</span>
                <span className="font-mono">{fmt(tax)}</span>
              </div>
              <div className="flex justify-between border-t border-border pt-3 font-medium text-foreground">
                <span>Total</span>
                <span className="font-mono">{fmt(total)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={items.length === 0 || submitting}
              className="mt-6 w-full bg-foreground py-4 text-xs font-medium tracking-widest uppercase text-background transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {submitting ? "Placing order…" : "Place Order"}
            </button>

            {orderError && (
              <p className="mt-3 text-center text-xs text-destructive">{orderError}</p>
            )}

            {subtotal > 0 && subtotal < FREE_SHIPPING_THRESHOLD && (
              <p className="mt-3 text-center text-xs text-muted-foreground">
                Add {fmt(FREE_SHIPPING_THRESHOLD - subtotal)} more for free shipping
              </p>
            )}
          </aside>

        </form>
      </main>
      <Footer />
    </div>
  )
}
