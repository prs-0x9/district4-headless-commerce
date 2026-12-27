export interface OrderItem {
  id: number
  productId: string
  productName: string
  quantity: number
  unitPriceCents: number
}

/** An order as the API returns it. All amounts are whole cents. */
export interface Order {
  id: number
  customerName: string
  email: string
  shippingAddress: string
  subtotalCents: number
  shippingCents: number
  taxCents: number
  totalCents: number
  orderDate: string
  status: string
  items: OrderItem[]
}
