// Shows the customer an estimate before checkout. The API calculates the real total in
// backend OrderService.java, so keep these numbers the same.
const TAX_PERCENT = 8
const FLAT_SHIPPING_CENTS = 799
export const FREE_SHIPPING_THRESHOLD_CENTS = 10000

export function estimateTotals(subtotal: number) {
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD_CENTS ? 0 : FLAT_SHIPPING_CENTS
  const tax = Math.round((subtotal * TAX_PERCENT) / 100)
  return { shipping, tax, total: subtotal + shipping + tax }
}
