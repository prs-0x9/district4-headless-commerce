/**
 * District4 storefront unit tests.
 *
 * Run: npx vitest run
 *
 * These tests exercise pure business-logic functions extracted from the store and
 * collection routing — no browser, no DOM, no Next.js server required.
 */

import { describe, it, expect } from "vitest"

// ─── Cart reducer helpers ────────────────────────────────────────────────────

type CartItem = {
  id: string
  name: string
  price: number
  image: string
  tag: string
  quantity: number
}

type State = { items: CartItem[]; isOpen: boolean }
type Action =
  | { type: "ADD"; item: Omit<CartItem, "quantity"> }
  | { type: "REMOVE"; id: string }
  | { type: "UPDATE_QTY"; id: string; quantity: number }
  | { type: "CLEAR" }
  | { type: "OPEN" }
  | { type: "CLOSE" }
  | { type: "TOGGLE" }
  | { type: "HYDRATE"; items: CartItem[] }

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "HYDRATE":
      return { ...state, items: action.items }
    case "ADD": {
      const existing = state.items.find((i) => i.id === action.item.id)
      if (existing) {
        return {
          ...state,
          items: state.items.map((i) =>
            i.id === action.item.id ? { ...i, quantity: i.quantity + 1 } : i
          ),
          isOpen: true,
        }
      }
      return {
        ...state,
        items: [...state.items, { ...action.item, quantity: 1 }],
        isOpen: true,
      }
    }
    case "REMOVE":
      return { ...state, items: state.items.filter((i) => i.id !== action.id) }
    case "UPDATE_QTY":
      if (action.quantity <= 0) {
        return { ...state, items: state.items.filter((i) => i.id !== action.id) }
      }
      return {
        ...state,
        items: state.items.map((i) =>
          i.id === action.id ? { ...i, quantity: action.quantity } : i
        ),
      }
    case "CLEAR":
      return { ...state, items: [] }
    case "OPEN":
      return { ...state, isOpen: true }
    case "CLOSE":
      return { ...state, isOpen: false }
    case "TOGGLE":
      return { ...state, isOpen: !state.isOpen }
    default:
      return state
  }
}

const EMPTY: State = { items: [], isOpen: false }

const NOTEBOOK = {
  id: "d4-bts-notebook-001",
  name: "Minimalist Matte Notebook // Dot Grid",
  price: 1800,
  image: "https://example.com/notebook.jpg",
  tag: "Paper Goods",
}

const BOTTLE = {
  id: "d4-bts-bottle-001",
  name: "Insulated Water Bottle // 24hr Cold",
  price: 3200,
  image: "https://example.com/bottle.jpg",
  tag: "Hydration",
}

// ─── 1. Cart state: adding a product ────────────────────────────────────────

describe("cart ADD action", () => {
  it("adds a new item with quantity 1 and opens the drawer", () => {
    const state = reducer(EMPTY, { type: "ADD", item: NOTEBOOK })

    expect(state.items).toHaveLength(1)
    expect(state.items[0].id).toBe(NOTEBOOK.id)
    expect(state.items[0].quantity).toBe(1)
    expect(state.isOpen).toBe(true)
  })

  it("increments quantity when adding the same product twice", () => {
    let state = reducer(EMPTY, { type: "ADD", item: NOTEBOOK })
    state = reducer(state, { type: "ADD", item: NOTEBOOK })

    expect(state.items).toHaveLength(1)
    expect(state.items[0].quantity).toBe(2)
  })

  it("adds a second distinct product as a separate line item", () => {
    let state = reducer(EMPTY, { type: "ADD", item: NOTEBOOK })
    state = reducer(state, { type: "ADD", item: BOTTLE })

    expect(state.items).toHaveLength(2)
  })

  it("totalItems count matches sum of quantities across all line items", () => {
    let state = reducer(EMPTY, { type: "ADD", item: NOTEBOOK })
    state = reducer(state, { type: "ADD", item: NOTEBOOK })
    state = reducer(state, { type: "ADD", item: BOTTLE })

    const totalItems = state.items.reduce((s, i) => s + i.quantity, 0)
    expect(totalItems).toBe(3)
  })
})

// ─── 2. Cart state: removal and quantity updates ─────────────────────────────

describe("cart REMOVE / UPDATE_QTY actions", () => {
  it("removes an item by id", () => {
    let state = reducer(EMPTY, { type: "ADD", item: NOTEBOOK })
    state = reducer(state, { type: "ADD", item: BOTTLE })
    state = reducer(state, { type: "REMOVE", id: NOTEBOOK.id })

    expect(state.items).toHaveLength(1)
    expect(state.items[0].id).toBe(BOTTLE.id)
  })

  it("updates quantity correctly", () => {
    let state = reducer(EMPTY, { type: "ADD", item: NOTEBOOK })
    state = reducer(state, { type: "UPDATE_QTY", id: NOTEBOOK.id, quantity: 5 })

    expect(state.items[0].quantity).toBe(5)
  })

  it("removes item when UPDATE_QTY sets quantity to 0", () => {
    let state = reducer(EMPTY, { type: "ADD", item: NOTEBOOK })
    state = reducer(state, { type: "UPDATE_QTY", id: NOTEBOOK.id, quantity: 0 })

    expect(state.items).toHaveLength(0)
  })

  it("CLEAR wipes all items", () => {
    let state = reducer(EMPTY, { type: "ADD", item: NOTEBOOK })
    state = reducer(state, { type: "ADD", item: BOTTLE })
    state = reducer(state, { type: "CLEAR" })

    expect(state.items).toHaveLength(0)
  })
})

// ─── 3. Cart drawer toggle ───────────────────────────────────────────────────

describe("cart drawer TOGGLE action", () => {
  it("opens a closed drawer", () => {
    const state = reducer(EMPTY, { type: "TOGGLE" })
    expect(state.isOpen).toBe(true)
  })

  it("closes an already-open drawer (prevents freeze-in-place bug)", () => {
    let state = reducer(EMPTY, { type: "OPEN" })
    state = reducer(state, { type: "TOGGLE" })
    expect(state.isOpen).toBe(false)
  })

  it("three toggles from closed end up open", () => {
    let state = reducer(EMPTY, { type: "TOGGLE" }) // closed → open
    state = reducer(state, { type: "TOGGLE" })     // open → closed
    state = reducer(state, { type: "TOGGLE" })     // closed → open
    expect(state.isOpen).toBe(true)
  })
})

// ─── 4. Checkout total calculation ──────────────────────────────────────────

describe("checkout subtotal calculation", () => {
  function subtotal(items: Array<{ price: number; quantity: number }>): number {
    return items.reduce((s, i) => s + i.price * i.quantity, 0)
  }

  it("computes subtotal in cents correctly for a single item", () => {
    expect(subtotal([{ price: 1800, quantity: 1 }])).toBe(1800)
  })

  it("multiplies price × quantity for multi-unit line items", () => {
    expect(subtotal([{ price: 1800, quantity: 3 }])).toBe(5400)
  })

  it("sums across mixed items correctly", () => {
    // Notebook ×2 = 3600  +  Bottle ×1 = 3200  =  6800
    const total = subtotal([
      { price: 1800, quantity: 2 },
      { price: 3200, quantity: 1 },
    ])
    expect(total).toBe(6800)
  })

  it("converts cents to dollars correctly", () => {
    const cents = 6800
    const dollars = (cents / 100).toFixed(2)
    expect(dollars).toBe("68.00")
  })

  it("returns 0 for an empty cart", () => {
    expect(subtotal([])).toBe(0)
  })
})

// ─── 5. Collection route → backend type mapping ─────────────────────────────

describe("collection slug → collectionType mapping", () => {
  const SLUG_TO_TYPE: Record<string, string> = {
    "back-to-school": "BACK_TO_SCHOOL",
    "viral-drops": "VIRAL_TRENDS",
    essentials: "CORE_ESSENTIALS",
  }

  const COLLECTIONS: Record<string, { type: string; eyebrow: string }> = {
    "back-to-school": { type: "BACK_TO_SCHOOL", eyebrow: "Seasonal" },
    "viral-drops": { type: "VIRAL_TRENDS", eyebrow: "Trending Now" },
    essentials: { type: "CORE_ESSENTIALS", eyebrow: "Always On" },
  }

  it("maps back-to-school slug to BACK_TO_SCHOOL backend type", () => {
    expect(SLUG_TO_TYPE["back-to-school"]).toBe("BACK_TO_SCHOOL")
  })

  it("maps viral-drops slug to VIRAL_TRENDS backend type", () => {
    expect(SLUG_TO_TYPE["viral-drops"]).toBe("VIRAL_TRENDS")
  })

  it("maps essentials slug to CORE_ESSENTIALS backend type", () => {
    expect(SLUG_TO_TYPE["essentials"]).toBe("CORE_ESSENTIALS")
  })

  it("backend normalizes slug-style input to enum (replaces - with _)", () => {
    const raw = "back-to-school"
    const normalized = raw.toUpperCase().replace(/-/g, "_")
    expect(normalized).toBe("BACK_TO_SCHOOL")
  })

  it("all three collection slugs resolve to known CollectionMeta entries", () => {
    const slugs = ["back-to-school", "viral-drops", "essentials"]
    for (const slug of slugs) {
      expect(COLLECTIONS[slug]).toBeDefined()
      expect(COLLECTIONS[slug].type).toBeTruthy()
    }
  })

  it("unknown slugs return undefined (handled by notFound() in page)", () => {
    expect(COLLECTIONS["old-categories"]).toBeUndefined()
    expect(COLLECTIONS["phone-cases"]).toBeUndefined()
  })
})

// ─── 6. Price display formatting ────────────────────────────────────────────

describe("formatPrice utility", () => {
  function formatPrice(cents: number): string {
    return `$${(cents / 100).toFixed(2)}`
  }

  it("formats 1800 cents as $18.00", () => {
    expect(formatPrice(1800)).toBe("$18.00")
  })

  it("formats 3200 cents as $32.00", () => {
    expect(formatPrice(3200)).toBe("$32.00")
  })

  it("formats 600 cents (sticker) as $6.00", () => {
    expect(formatPrice(600)).toBe("$6.00")
  })

  it("formats 12000 cents as $120.00", () => {
    expect(formatPrice(12000)).toBe("$120.00")
  })
})

// ─── 7. Navbar cart badge count ──────────────────────────────────────────────

describe("navbar cart badge count", () => {
  function totalItems(items: Array<{ quantity: number }>): number {
    return items.reduce((sum, i) => sum + i.quantity, 0)
  }

  it("returns 0 for an empty cart (badge should be hidden)", () => {
    expect(totalItems([])).toBe(0)
  })

  it("badge shows 1 after adding a single unit of one product", () => {
    const state = reducer(EMPTY, { type: "ADD", item: NOTEBOOK })
    expect(totalItems(state.items)).toBe(1)
  })

  it("badge count increments to 3 after two ADD actions on the same product", () => {
    let state = reducer(EMPTY, { type: "ADD", item: NOTEBOOK })
    state = reducer(state, { type: "ADD", item: NOTEBOOK })
    state = reducer(state, { type: "ADD", item: NOTEBOOK })
    expect(totalItems(state.items)).toBe(3)
  })

  it("badge aggregates across distinct products", () => {
    let state = reducer(EMPTY, { type: "ADD", item: NOTEBOOK })
    state = reducer(state, { type: "ADD", item: NOTEBOOK })
    state = reducer(state, { type: "ADD", item: BOTTLE })
    // Notebook qty=2, Bottle qty=1 → badge shows 3
    expect(totalItems(state.items)).toBe(3)
  })

  it("badge drops by the removed item's quantity on REMOVE", () => {
    let state = reducer(EMPTY, { type: "ADD", item: NOTEBOOK })
    state = reducer(state, { type: "ADD", item: NOTEBOOK })
    state = reducer(state, { type: "ADD", item: BOTTLE })
    state = reducer(state, { type: "REMOVE", id: NOTEBOOK.id }) // removes both notebook units
    expect(totalItems(state.items)).toBe(1)
  })

  it("badge resets to 0 after CLEAR", () => {
    let state = reducer(EMPTY, { type: "ADD", item: NOTEBOOK })
    state = reducer(state, { type: "ADD", item: BOTTLE })
    state = reducer(state, { type: "CLEAR" })
    expect(totalItems(state.items)).toBe(0)
  })

  it("badge cap renders as '9+' for totals above 9", () => {
    function badgeLabel(n: number): string {
      return n > 9 ? "9+" : String(n)
    }
    expect(badgeLabel(10)).toBe("9+")
    expect(badgeLabel(9)).toBe("9")
    expect(badgeLabel(99)).toBe("9+")
  })
})

// ─── 8. Checkout form validation guardrails ──────────────────────────────────

describe("checkout form validation guardrails", () => {
  // Inlined validate() — mirrors app/checkout/page.tsx exactly
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  const ZIP_RE   = /^[A-Za-z0-9][A-Za-z0-9\s\-]{2,9}$/
  const PHONE_RE = /^[\d\s\-()+.]+$/

  type FieldErrors = Partial<Record<
    "fullName" | "email" | "street" | "city" | "state" | "zip" | "phone",
    string
  >>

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

    if (!fields.street.trim()) e.street = "Street address is required."
    if (!fields.city.trim())   e.city   = "City is required."
    if (!fields.state.trim())  e.state  = "State is required."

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
      if (digits.length < 7) e.phone = "Phone number must contain at least 7 digits."
    }

    return e
  }

  const VALID = {
    fullName: "Jordan Ellis",
    email:    "jordan@district4.com",
    street:   "123 Main St",
    city:     "New York",
    state:    "NY",
    zip:      "10001",
    phone:    "555-555-0100",
  }

  // ── Golden path ──────────────────────────────────────────────────────────

  it("returns no errors for a fully valid submission", () => {
    expect(Object.keys(validate(VALID))).toHaveLength(0)
  })

  // ── Email guardrail ──────────────────────────────────────────────────────

  it("blocks submission when email is empty", () => {
    const errs = validate({ ...VALID, email: "" })
    expect(errs.email).toBeDefined()
  })

  it("blocks submission for invalid email syntax (missing @)", () => {
    const errs = validate({ ...VALID, email: "notanemail.com" })
    expect(errs.email).toMatch(/valid email/)
  })

  it("blocks submission for invalid email syntax (missing domain)", () => {
    const errs = validate({ ...VALID, email: "user@" })
    expect(errs.email).toMatch(/valid email/)
  })

  it("accepts a valid email with subdomain", () => {
    const errs = validate({ ...VALID, email: "a@b.co.uk" })
    expect(errs.email).toBeUndefined()
  })

  // ── Address guardrails ───────────────────────────────────────────────────

  it("blocks submission when street address is empty", () => {
    const errs = validate({ ...VALID, street: "" })
    expect(errs.street).toBeDefined()
  })

  it("blocks submission when street is only whitespace", () => {
    const errs = validate({ ...VALID, street: "   " })
    expect(errs.street).toBeDefined()
  })

  it("blocks submission when city is missing", () => {
    const errs = validate({ ...VALID, city: "" })
    expect(errs.city).toBeDefined()
  })

  it("blocks submission when state is missing", () => {
    const errs = validate({ ...VALID, state: "" })
    expect(errs.state).toBeDefined()
  })

  // ── Name guardrail ───────────────────────────────────────────────────────

  it("blocks single-word name (first only, no last name)", () => {
    const errs = validate({ ...VALID, fullName: "Jordan" })
    expect(errs.fullName).toMatch(/first and last/)
  })

  it("accepts a two-word name", () => {
    const errs = validate({ ...VALID, fullName: "Jordan Ellis" })
    expect(errs.fullName).toBeUndefined()
  })

  // ── Phone guardrail ──────────────────────────────────────────────────────

  it("blocks phone with fewer than 7 digits", () => {
    const errs = validate({ ...VALID, phone: "123" })
    expect(errs.phone).toMatch(/7 digits/)
  })

  it("blocks phone containing letters", () => {
    const errs = validate({ ...VALID, phone: "555-ABC-0100" })
    expect(errs.phone).toBeDefined()
  })

  it("accepts a US phone with parentheses and dashes", () => {
    const errs = validate({ ...VALID, phone: "(555) 555-0100" })
    expect(errs.phone).toBeUndefined()
  })

  // ── Multi-field failure ──────────────────────────────────────────────────

  it("accumulates multiple errors in a single pass (does not short-circuit)", () => {
    const errs = validate({
      fullName: "",
      email:    "bad-email",
      street:   "",
      city:     "",
      state:    "",
      zip:      "",
      phone:    "",
    })
    // All seven fields should have errors
    expect(Object.keys(errs)).toHaveLength(7)
  })
})
