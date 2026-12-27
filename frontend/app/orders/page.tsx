"use client"

import { useEffect, useState } from "react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { useAuth } from "@/lib/authStore"
import { apiFetch } from "@/lib/api"
import type { Order } from "@/lib/orders"
import { formatPrice } from "@/lib/utils"

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}

export default function OrdersPage() {
  const { session, hydrated } = useAuth()
  const [orders, setOrders] = useState<Order[] | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    if (!session) return
    apiFetch("/api/orders/mine")
      .then((res) => { if (!res.ok) throw new Error(); return res.json() })
      .then(setOrders)
      .catch(() => setError(true))
  }, [session])

  if (!hydrated) return null

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-16 md:py-24">

        <div className="mb-12 text-center">
          <p className="text-xs font-medium tracking-widest uppercase text-muted-foreground">
            Order History
          </p>
          <h1 className="mt-3 font-serif text-4xl tracking-tight text-foreground md:text-5xl">
            Your orders
          </h1>
          <p className="mx-auto mt-4 max-w-sm text-pretty leading-relaxed text-muted-foreground">
            {session
              ? `Orders placed with ${session.email}.`
              : "Sign in to see the orders placed with your account."}
          </p>
        </div>

        {!session && (
          <div className="flex justify-center">
            <a href="/login" className="bg-foreground px-10 py-3 text-xs font-medium tracking-widest uppercase text-background transition-opacity hover:opacity-80">
              Sign in
            </a>
          </div>
        )}

        {error && (
          <p className="text-center text-sm text-destructive">Failed to load your orders. Please try again.</p>
        )}

        {orders !== null && (
          <div className="mt-12">
            {orders.length === 0 ? (
              <p className="text-center text-sm text-muted-foreground">
                You haven't placed any orders yet.
              </p>
            ) : (
              <ul className="space-y-6">
                {orders.map((order) => (
                  <li key={order.id} className="border border-border p-6">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <p className="font-mono text-xs text-muted-foreground">
                          {formatDate(order.orderDate)}
                        </p>
                        <h2 className="mt-1 font-medium text-foreground">
                          {order.customerName}
                        </h2>
                        <p className="text-xs text-muted-foreground">{order.shippingAddress}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <span
                          className={`inline-block border px-2 py-0.5 text-[10px] font-medium tracking-widest uppercase ${
                            order.status === "SHIPPED"
                              ? "border-foreground text-foreground"
                              : "border-border text-muted-foreground"
                          }`}
                        >
                          {order.status}
                        </span>
                        <p className="mt-1.5 font-mono text-sm font-medium text-foreground">
                          D4-{String(order.id).padStart(5, "0")}
                        </p>
                      </div>
                    </div>

                    <ul className="mt-5 space-y-2 border-t border-border pt-5">
                      {order.items.map((item) => (
                        <li key={item.id} className="flex items-baseline justify-between text-sm">
                          <span className="text-foreground">
                            {item.productName}
                            <span className="ml-2 text-muted-foreground">× {item.quantity}</span>
                          </span>
                          <span className="font-mono text-muted-foreground">
                            {formatPrice(item.unitPriceCents * item.quantity)}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <p className="mt-4 text-right text-xs text-muted-foreground">
                      Shipping {formatPrice(order.shippingCents)} · Tax {formatPrice(order.taxCents)}
                    </p>
                    <div className="mt-4 flex justify-end border-t border-border pt-4">
                      <p className="text-sm font-medium text-foreground">
                        Total{" "}
                        <span className="ml-2 font-mono">{formatPrice(order.totalCents)}</span>
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

      </main>
      <Footer />
    </div>
  )
}
