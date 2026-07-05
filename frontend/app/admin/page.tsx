"use client"

import { useEffect, useState } from "react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { useAuth } from "@/lib/authStore"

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

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

export default function AdminPage() {
  const { session, hydrated } = useAuth()
  const [orders, setOrders] = useState<OrderData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [updating, setUpdating] = useState<number | null>(null)

  useEffect(() => {
    if (!hydrated || !session) { setLoading(false); return }
    fetch("http://localhost:8080/api/orders")
      .then((res) => { if (!res.ok) throw new Error(); return res.json() })
      .then((data) => { setOrders(data); setLoading(false) })
      .catch(() => { setError("Failed to load orders."); setLoading(false) })
  }, [hydrated, session])

  async function toggleStatus(order: OrderData) {
    const next = order.status === "SHIPPED" ? "PENDING" : "SHIPPED"
    setUpdating(order.id)
    try {
      const res = await fetch(
        `http://localhost:8080/api/orders/${order.id}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: next }),
        }
      )
      if (!res.ok) throw new Error()
      const updated: OrderData = await res.json()
      setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)))
    } catch {
      // silent — row stays unchanged on failure
    } finally {
      setUpdating(null)
    }
  }

  if (!hydrated) return null

  if (!session) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Navbar />
        <main className="flex min-h-[70vh] flex-col items-center justify-center gap-6 px-4 text-center">
          <p className="text-xs font-medium tracking-widest uppercase text-muted-foreground">
            Restricted
          </p>
          <h1 className="font-serif text-3xl tracking-tight text-foreground">
            Sign in to access the dashboard
          </h1>
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
            This area is reserved for store administrators. Please sign in to continue.
          </p>
          <a
            href="/login"
            className="bg-foreground px-10 py-3 text-xs font-medium tracking-widest uppercase text-background transition-opacity hover:opacity-80"
          >
            Sign in
          </a>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-16">

        <div className="mb-10">
          <p className="text-xs font-medium tracking-widest uppercase text-muted-foreground">
            Internal
          </p>
          <h1 className="mt-2 font-serif text-3xl tracking-tight text-foreground md:text-4xl">
            Order Management
          </h1>
          {!loading && !error && (
            <p className="mt-1 text-sm text-muted-foreground">
              {orders.length} {orders.length === 1 ? "order" : "orders"} total
            </p>
          )}
        </div>

        {loading ? (
          <div className="flex min-h-40 items-center justify-center">
            <span className="animate-pulse text-xs font-medium tracking-widest uppercase text-muted-foreground">
              Loading orders…
            </span>
          </div>
        ) : error ? (
          <p className="text-sm text-destructive">{error}</p>
        ) : orders.length === 0 ? (
          <p className="text-sm text-muted-foreground">No orders placed yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  {["Order", "Customer", "Date", "Total", "Status", "Action"].map((h) => (
                    <th
                      key={h}
                      className="pb-3 pr-8 last:pr-0 text-xs font-medium tracking-widest uppercase text-muted-foreground whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td className="py-4 pr-8 whitespace-nowrap">
                      <p className="font-mono text-xs font-medium text-foreground">
                        D4-{String(order.id).padStart(5, "0")}
                      </p>
                      <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                        #{order.id}
                      </p>
                    </td>
                    <td className="py-4 pr-8">
                      <p className="font-medium text-foreground">{order.customerName}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{order.email}</p>
                    </td>
                    <td className="py-4 pr-8 font-mono text-xs text-muted-foreground whitespace-nowrap">
                      {formatDate(order.orderDate)}
                    </td>
                    <td className="py-4 pr-8 font-mono text-sm text-foreground whitespace-nowrap">
                      ${order.totalAmount.toFixed(2)}
                    </td>
                    <td className="py-4 pr-8">
                      <span
                        className={`inline-block border px-2 py-0.5 text-[10px] font-medium tracking-widest uppercase whitespace-nowrap ${
                          order.status === "SHIPPED"
                            ? "border-foreground text-foreground"
                            : "border-border text-muted-foreground"
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="py-4">
                      <button
                        type="button"
                        onClick={() => toggleStatus(order)}
                        disabled={updating === order.id}
                        className="border border-border px-3 py-1.5 text-[10px] font-medium tracking-widest uppercase text-muted-foreground transition-colors hover:border-foreground hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
                      >
                        {updating === order.id
                          ? "…"
                          : order.status === "SHIPPED"
                          ? "Mark Pending"
                          : "Mark Shipped"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </main>
      <Footer />
    </div>
  )
}
