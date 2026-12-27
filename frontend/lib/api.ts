/** Base URL of the Spring Boot API. Override with NEXT_PUBLIC_API_URL (see .env.example). */
const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080").replace(/\/+$/, "")

/** Builds an absolute API URL, e.g. apiUrl("/api/products"). */
export function apiUrl(path: string): string {
  return `${API_BASE_URL}${path}`
}
