"use client"

import { useState } from "react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { apiUrl } from "@/lib/api"

interface OrderItemData {
  id: number
  productName: string
  quantity: number
  price: number
}

interface OrderData {
  id: number
  customerName: string
  email: string
  shippingAddress: string
  totalAmount: number
  orderDate: string
  status: string
  items: OrderItemData[]
}

function fmt(dollars: number) {
  return `$${dollars.toFixed(2)}`
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}

export default function OrdersPage() {
  const [email, setEmail] = useState("")
  const [orders, setOrders] = useState<OrderData[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setOrders(null)
    setLoading(true)

    try {
      const res = await fetch(
        apiUrl(`/api/orders/search?email=${encodeURIComponent(email.trim())}`),
        { headers: { Accept: "application/json" } }
      )
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(
          (body as { message?: string }).message ?? `Error ${res.status}`
        )
      }
      setOrders(await res.json())
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to look up orders. Please try again."
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-16 md:py-24">

        <div className="mb-12 text-center">
          <p className="text-xs font-medium tracking-widest uppercase text-muted-foreground">
            Order History
          </p>
          <h1 className="mt-3 font-serif text-4xl tracking-tight text-foreground md:text-5xl">
            Track your order
          </h1>
          <p className="mx-auto mt-4 max-w-sm text-pretty leading-relaxed text-muted-foreground">
            Enter the email address used at checkout to view your order history.
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex flex-col gap-3 sm:flex-row">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@email.com"
            autoComplete="email"
            className="h-12 flex-1 border border-input bg-transparent px-4 text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <button
            type="submit"
            disabled={loading}
            className="h-12 bg-foreground px-8 text-xs font-medium tracking-widest uppercase text-background transition-opacity hover:opacity-80 disabled:opacity-40"
          >
            {loading ? "Looking up…" : "Look up"}
          </button>
        </form>

        {error && (
          <p className="mt-6 text-center text-sm text-destructive">{error}</p>
        )}

        {orders !== null && (
          <div className="mt-12">
            {orders.length === 0 ? (
              <p className="text-center text-sm text-muted-foreground">
                No orders found for this email.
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
                            {fmt(item.price * item.quantity)}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-4 flex justify-end border-t border-border pt-4">
                      <p className="text-sm font-medium text-foreground">
                        Total{" "}
                        <span className="ml-2 font-mono">{fmt(order.totalAmount)}</span>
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
