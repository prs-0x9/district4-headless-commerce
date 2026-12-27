export type FieldErrors = Partial<Record<
  "fullName" | "email" | "street" | "city" | "state" | "zip" | "phone",
  string
>>

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const ZIP_RE   = /^[A-Za-z0-9][A-Za-z0-9\s\-]{2,9}$/
const PHONE_RE = /^[\d\s\-().+]+$/

/** Validates the shipping form. Returns every failing field, not just the first. */
export function validateCheckout(fields: Record<string, string>): FieldErrors {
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
