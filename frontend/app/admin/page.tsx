"use client"

import { useEffect, useState } from "react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { useAuth } from "@/lib/authStore"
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

type Status = "PENDING" | "SHIPPED" | "DELIVERED"
const STATUSES: Status[] = ["PENDING", "SHIPPED", "DELIVERED"]

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric", month: "short", day: "numeric",
  })
}

function statusStyles(status: string): string {
  switch (status) {
    case "SHIPPED":   return "border-blue-500 text-blue-600 dark:text-blue-400"
    case "DELIVERED": return "border-green-600 text-green-700 dark:text-green-500"
    default:          return "border-border text-muted-foreground"
  }
}

export default function AdminPage() {
  const { session, hydrated } = useAuth()
  const [orders, setOrders]   = useState<OrderData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState<string | null>(null)
  const [updating, setUpdating] = useState<number | null>(null)

  useEffect(() => {
    if (!hydrated || !session) { setLoading(false); return }
    fetch(apiUrl("/api/orders"))
      .then((res) => { if (!res.ok) throw new Error(); return res.json() })
      .then((data) => { setOrders(data); setLoading(false) })
      .catch(() => { setError("Failed to load orders."); setLoading(false) })
  }, [hydrated, session])

  async function handleStatusChange(orderId: number, newStatus: string) {
    setUpdating(orderId)
    try {
      const res = await fetch(apiUrl(`/api/orders/${orderId}/status`), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      })
      if (!res.ok) throw new Error()
      const updated: OrderData = await res.json()
      setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)))
    } catch {
      // Row stays unchanged on failure — network error is transient
    } finally {
      setUpdating(null)
    }
  }

  // ── Auth guard ────────────────────────────────────────────────────────────
  if (!hydrated) return null

  if (!session) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Navbar />
        <main className="flex min-h-[70vh] flex-col items-center justify-center gap-6 px-4 text-center">
          <p className="text-xs font-medium tracking-widest uppercase text-muted-foreground">Restricted</p>
          <h1 className="font-serif text-3xl tracking-tight text-foreground">
            Sign in to access the dashboard
          </h1>
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
            This area is reserved for store administrators.
          </p>
          <a href="/login" className="bg-foreground px-10 py-3 text-xs font-medium tracking-widest uppercase text-background transition-opacity hover:opacity-80">
            Sign in
          </a>
        </main>
        <Footer />
      </div>
    )
  }

  // ── Dashboard ─────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-16">

        {/* Header */}
        <div className="mb-10 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium tracking-widest uppercase text-muted-foreground">Internal</p>
            <h1 className="mt-2 font-serif text-3xl tracking-tight text-foreground md:text-4xl">
              Order Management
            </h1>
            {!loading && !error && (
              <p className="mt-1 text-sm text-muted-foreground">
                {orders.length} {orders.length === 1 ? "order" : "orders"} total
              </p>
            )}
          </div>

          {/* Status legend */}
          {!loading && !error && orders.length > 0 && (
            <div className="hidden items-center gap-4 sm:flex">
              {STATUSES.map((s) => (
                <span key={s} className={`inline-flex items-center gap-1.5 text-[10px] font-medium tracking-widest uppercase ${statusStyles(s)}`}>
                  <span className="size-1.5 rounded-full bg-current" />
                  {s}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Body states */}
        {loading ? (
          <div className="flex min-h-40 items-center justify-center">
            <span className="animate-pulse text-xs font-medium tracking-widest uppercase text-muted-foreground">
              Loading orders…
            </span>
          </div>
        ) : error ? (
          <p className="text-sm text-destructive">{error}</p>
        ) : orders.length === 0 ? (
          <div className="border border-border px-8 py-16 text-center">
            <p className="text-xs font-medium tracking-widest uppercase text-muted-foreground">No orders yet</p>
            <p className="mt-2 text-sm text-muted-foreground">Orders will appear here once customers complete checkout.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  {["Order", "Customer", "Email", "Date", "Total", "Status", "Fulfillment"].map((h) => (
                    <th key={h} className="pb-3 pr-6 last:pr-0 text-[10px] font-medium tracking-widest uppercase text-muted-foreground whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.map((order) => (
                  <tr key={order.id} className="group">

                    {/* Order ID */}
                    <td className="py-4 pr-6 whitespace-nowrap">
                      <p className="font-mono text-xs font-medium text-foreground">
                        D4-{String(order.id).padStart(5, "0")}
                      </p>
                      <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">#{order.id}</p>
                    </td>

                    {/* Customer name */}
                    <td className="py-4 pr-6 whitespace-nowrap">
                      <p className="font-medium text-foreground">{order.customerName}</p>
                    </td>

                    {/* Email — separate column */}
                    <td className="py-4 pr-6">
                      <p className="max-w-[180px] truncate text-xs text-muted-foreground">{order.email}</p>
                    </td>

                    {/* Date */}
                    <td className="py-4 pr-6 font-mono text-xs text-muted-foreground whitespace-nowrap">
                      {formatDate(order.orderDate)}
                    </td>

                    {/* Total */}
                    <td className="py-4 pr-6 font-mono text-sm text-foreground whitespace-nowrap">
                      ${order.totalAmount.toFixed(2)}
                    </td>

                    {/* Status badge */}
                    <td className="py-4 pr-6">
                      <span className={`inline-block border px-2 py-0.5 text-[10px] font-medium tracking-widest uppercase whitespace-nowrap ${statusStyles(order.status)}`}>
                        {order.status}
                      </span>
                    </td>

                    {/* Fulfillment dropdown */}
                    <td className="py-4">
                      <select
                        value={order.status}
                        disabled={updating === order.id}
                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        className="border border-border bg-background px-2 py-1.5 text-[10px] font-medium tracking-widest uppercase text-muted-foreground outline-none transition-colors hover:border-foreground hover:text-foreground focus:border-foreground focus:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                        aria-label={`Update status for order #${order.id}`}
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                      {updating === order.id && (
                        <span className="ml-2 inline-block size-3 animate-spin rounded-full border-2 border-current border-t-transparent text-muted-foreground" />
                      )}
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Order detail expansion — items breakdown */}
        {!loading && !error && orders.length > 0 && (
          <div className="mt-12 space-y-4">
            <h2 className="text-xs font-medium tracking-widest uppercase text-muted-foreground">
              Item Breakdown
            </h2>
            {orders.map((order) => (
              <details key={order.id} className="border border-border">
                <summary className="flex cursor-pointer items-center justify-between px-5 py-3 text-xs font-medium text-foreground hover:bg-secondary/30">
                  <span>
                    D4-{String(order.id).padStart(5, "0")} — {order.customerName}
                  </span>
                  <span className="text-muted-foreground">{order.items.length} item{order.items.length !== 1 ? "s" : ""}</span>
                </summary>
                <ul className="divide-y divide-border border-t border-border">
                  {order.items.map((item) => (
                    <li key={item.id} className="flex items-center justify-between px-5 py-3 text-xs text-muted-foreground">
                      <span>{item.productName}</span>
                      <span className="font-mono">
                        {item.quantity} × ${item.price.toFixed(2)} = ${(item.quantity * item.price).toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        )}

      </main>
      <Footer />
    </div>
  )
}
