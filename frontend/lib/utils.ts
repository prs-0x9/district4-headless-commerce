import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Formats an integer amount of cents as US dollars, e.g. 1800 -> "$18.00". */
export function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`
}
