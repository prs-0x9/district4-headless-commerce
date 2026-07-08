"use client"

import { useRef, useState } from "react"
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

type FieldErrors = Partial<Record<
  "fullName" | "email" | "street" | "city" | "state" | "zip" | "phone",
  string
>>

const FIELD_ORDER: Array<keyof FieldErrors> = [
  "fullName", "email", "street", "city", "state", "zip", "phone",
]

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const ZIP_RE   = /^[A-Za-z0-9][A-Za-z0-9\s\-]{2,9}$/
const PHONE_RE = /^[\d\s\-().+]+$/

function validate(fields: Record<string, string>): FieldErrors {
  const e: FieldErrors = {}

  if (!fields.fullName.trim()) {
    e.fullName = "Full name is required."
  } else if (fields.fullName.trim().split(/\s+/).length < 2) {
    e.fullName = "Please enter both a first and last name."
  }

  if (!fields.email.trim()) {
    e.email = "Email address is required."
  } else if (!EMAIL_RE.test(fields.email.trim())) {
    e.email = "Please enter a valid email address."
  }

  if (!fields.street.trim()) {
    e.street = "Street address is required."
  }

  if (!fields.city.trim()) {
    e.city = "City is required."
  }

  if (!fields.state.trim()) {
    e.state = "State is required."
  }

  if (!fields.zip.trim()) {
    e.zip = "ZIP / postal code is required."
  } else if (!ZIP_RE.test(fields.zip.trim())) {
    e.zip = "Enter a valid ZIP or postal code."
  }

  if (!fields.phone.trim()) {
    e.phone = "Phone number is required."
  } else if (!PHONE_RE.test(fields.phone.trim())) {
    e.phone = "Phone may only contain digits, spaces, hyphens, or parentheses."
  } else {
    const digits = fields.phone.replace(/\D/g, "")
    if (digits.length < 7) {
      e.phone = "Phone number must contain at least 7 digits."
    }
  }

  return e
}

const BASE_INPUT =
  "w-full border bg-transparent px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"

function inputCls(error?: string) {
  return `${BASE_INPUT} ${error ? "border-destructive" : "border-input"}`
}

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart()
  const { session, hydrated } = useAuth()
  const [submitting, setSubmitting] = useState(false)
  const [orderError, setOrderError] = useState<string | null>(null)
  const [success, setSuccess] = useState<SuccessState | null>(null)
  const [errors, setErrors] = useState<FieldErrors>({})

  const fieldRefs = useRef<Partial<Record<keyof FieldErrors, HTMLElement | null>>>({})

  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING
  const tax      = Math.round(subtotal * TAX_RATE)
  const total    = subtotal + shipping + tax

  function clearFieldError(field: keyof FieldErrors) {
    if (errors[field]) {
      setErrors((prev) => { const next = { ...prev }; delete next[field]; return next })
    }
  }

  function scrollToFirstError(errs: FieldErrors) {
    const firstKey = FIELD_ORDER.find((k) => errs[k])
    if (!firstKey) return
    const el = fieldRefs.current[firstKey]
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" })
      if (el instanceof HTMLInputElement) el.focus()
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setOrderError(null)

    const fd = new FormData(e.currentTarget)
    const fields = {
      fullName: (fd.get("fullName") as string ?? "").trim(),
      email:    (fd.get("email")    as string ?? "").trim(),
      street:   (fd.get("street")   as string ?? "").trim(),
      city:     (fd.get("city")     as string ?? "").trim(),
      state:    (fd.get("state")    as string ?? "").trim(),
      zip:      (fd.get("zip")      as string ?? "").trim(),
      phone:    (fd.get("phone")    as string ?? "").trim(),
    }

    const errs = validate(fields)
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      scrollToFirstError(errs)
      return
    }

    setErrors({})
    setSubmitting(true)

    const payload = {
      customerName:    fields.fullName,
      email:           fields.email,
      shippingAddress: `${fields.street}, ${fields.city}, ${fields.state} ${fields.zip}`,
      items: items.map((item) => ({
        productId:   item.id,
        productName: item.name,
        quantity:    item.quantity,
        price:       item.price / 100,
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

      const data = await res.json() as { id: number; totalAmount: number }
      clearCart()
      setSuccess({
        orderId:        data.id,
        trackingNumber: `D4-${String(data.id).padStart(5, "0")}`,
        totalAmount:    data.totalAmount,
      })
    } catch (err) {
      setOrderError(err instanceof Error ? err.message : "Something went wrong. Please try again.")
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
            <a href="/login"    className="bg-foreground px-8 py-3 text-xs font-medium tracking-widest uppercase text-background transition-opacity hover:opacity-80">Sign in</a>
            <a href="/register" className="border border-foreground px-8 py-3 text-xs font-medium tracking-widest uppercase text-foreground transition-colors hover:bg-foreground hover:text-background">Create account</a>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  // ── Success view ─────────────────────────────────────────────────────────────
  if (success) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Navbar />
        <main className="flex min-h-[65vh] flex-col items-center justify-center px-4 text-center">
          <p className="text-xs font-medium tracking-widest uppercase text-muted-foreground">Order Confirmed</p>
          <h1 className="mt-4 font-serif text-5xl tracking-tight text-foreground">Thank you.</h1>
          <p className="mx-auto mt-6 max-w-sm text-pretty leading-relaxed text-muted-foreground">
            Your tracking number is:
          </p>
          <p className="mt-3 font-mono text-2xl font-medium tracking-[0.2em] text-foreground">
            {success.trackingNumber}
          </p>
          <p className="mt-2 font-mono text-xs text-muted-foreground">
            Order #{success.orderId} · Total ${success.totalAmount.toFixed(2)}
          </p>
          <a href="/" className="mt-12 border border-foreground px-10 py-3 text-xs font-medium tracking-widest uppercase text-foreground transition-colors hover:bg-foreground hover:text-background">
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
          <p className="text-xs font-medium tracking-widest uppercase text-muted-foreground">Secure Checkout</p>
          <h1 className="mt-3 font-serif text-3xl tracking-tight text-foreground md:text-4xl">Complete your order</h1>
        </div>

        <form onSubmit={handleSubmit} noValidate className="grid gap-12 lg:grid-cols-[1fr_380px]">

          {/* ── Left: Shipping + Payment ──────────────────────────── */}
          <div className="space-y-10">

            <section>
              <h2 className="text-xs font-medium tracking-widest uppercase text-foreground">
                Shipping Address
              </h2>
              <div className="mt-5 grid gap-4">

                {/* Full Name */}
                <div>
                  <input
                    ref={(el) => { fieldRefs.current.fullName = el }}
                    name="fullName"
                    type="text"
                    placeholder="Full Name"
                    autoComplete="name"
                    defaultValue={`${session.firstName} ${session.lastName}`}
                    onChange={() => clearFieldError("fullName")}
                    className={inputCls(errors.fullName)}
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-xs text-destructive">{errors.fullName}</p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <input
                    ref={(el) => { fieldRefs.current.email = el }}
                    name="email"
                    type="email"
                    placeholder="Email Address (for order confirmation)"
                    autoComplete="email"
                    defaultValue={session.email}
                    onChange={() => clearFieldError("email")}
                    className={inputCls(errors.email)}
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-destructive">{errors.email}</p>
                  )}
                </div>

                {/* Street */}
                <div>
                  <input
                    ref={(el) => { fieldRefs.current.street = el }}
                    name="street"
                    type="text"
                    placeholder="Street Address"
                    autoComplete="street-address"
                    onChange={() => clearFieldError("street")}
                    className={inputCls(errors.street)}
                  />
                  {errors.street && (
                    <p className="mt-1 text-xs text-destructive">{errors.street}</p>
                  )}
                </div>

                {/* City + State */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <input
                      ref={(el) => { fieldRefs.current.city = el }}
                      name="city"
                      type="text"
                      placeholder="City"
                      autoComplete="address-level2"
                      onChange={() => clearFieldError("city")}
                      className={inputCls(errors.city)}
                    />
                    {errors.city && (
                      <p className="mt-1 text-xs text-destructive">{errors.city}</p>
                    )}
                  </div>
                  <div>
                    <input
                      ref={(el) => { fieldRefs.current.state = el }}
                      name="state"
                      type="text"
                      placeholder="State / Province"
                      autoComplete="address-level1"
                      onChange={() => clearFieldError("state")}
                      className={inputCls(errors.state)}
                    />
                    {errors.state && (
                      <p className="mt-1 text-xs text-destructive">{errors.state}</p>
                    )}
                  </div>
                </div>

                {/* ZIP */}
                <div>
                  <input
                    ref={(el) => { fieldRefs.current.zip = el }}
                    name="zip"
                    type="text"
                    placeholder="ZIP / Postal Code"
                    autoComplete="postal-code"
                    onChange={() => clearFieldError("zip")}
                    className={inputCls(errors.zip)}
                  />
                  {errors.zip && (
                    <p className="mt-1 text-xs text-destructive">{errors.zip}</p>
                  )}
                </div>

                {/* Phone */}
                <div>
                  <input
                    ref={(el) => { fieldRefs.current.phone = el }}
                    name="phone"
                    type="tel"
                    placeholder="Phone Number"
                    autoComplete="tel"
                    onChange={() => clearFieldError("phone")}
                    className={inputCls(errors.phone)}
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs text-destructive">{errors.phone}</p>
                  )}
                </div>

              </div>
            </section>

            <div className="border-t border-border" />

            <section>
              <div className="flex items-baseline gap-3">
                <h2 className="text-xs font-medium tracking-widest uppercase text-foreground">Payment</h2>
                <span className="text-xs text-muted-foreground">— demo mode, no charges processed</span>
              </div>
              <div className="mt-5 grid gap-4">
                <input
                  name="cardNumber"
                  type="text"
                  placeholder="Card Number"
                  maxLength={19}
                  className={`${BASE_INPUT} border-input font-mono tracking-widest placeholder:font-sans placeholder:tracking-normal`}
                />
                <div className="grid grid-cols-2 gap-4">
                  <input name="expiry" type="text" placeholder="MM / YY" maxLength={7} className={`${BASE_INPUT} border-input font-mono placeholder:font-sans`} />
                  <input name="cvv"    type="text" placeholder="CVV"     maxLength={4} className={`${BASE_INPUT} border-input font-mono placeholder:font-sans`} />
                </div>
              </div>
            </section>

          </div>

          {/* ── Right: Order Summary ───────────────────────────────── */}
          <aside className="h-fit border border-border p-6">
            <h2 className="text-xs font-medium tracking-widest uppercase text-foreground">Order Summary</h2>

            {items.length === 0 ? (
              <p className="mt-6 text-sm text-muted-foreground">Your cart is empty.</p>
            ) : (
              <ul className="mt-6 space-y-5">
                {items.map((item) => (
                  <li key={item.id} className="flex items-center gap-3">
                    <div className="relative size-14 shrink-0 overflow-hidden bg-secondary/40">
                      {item.image && (
                        <Image src={item.image} alt={item.name} fill sizes="56px" className="object-cover" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">{item.name}</p>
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
                <span>Subtotal</span><span className="font-mono">{fmt(subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                <span className="font-mono">{shipping === 0 ? "Free" : fmt(shipping)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Tax (8%)</span><span className="font-mono">{fmt(tax)}</span>
              </div>
              <div className="flex justify-between border-t border-border pt-3 font-medium text-foreground">
                <span>Total</span><span className="font-mono">{fmt(total)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={items.length === 0 || submitting}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 bg-foreground py-4 text-xs font-medium tracking-widest uppercase text-background transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {submitting && (
                <span className="size-3 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent" />
              )}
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
