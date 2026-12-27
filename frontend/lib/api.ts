const CSRF_COOKIE = "XSRF-TOKEN"
const SAFE_METHODS = new Set(["GET", "HEAD"])

function readCookie(name: string): string | null {
  const entry = document.cookie.split("; ").find((c) => c.startsWith(`${name}=`))
  return entry ? decodeURIComponent(entry.slice(name.length + 1)) : null
}

/** The API sets the token cookie on any request, so fetch one if we don't have it yet. */
async function csrfToken(): Promise<string> {
  if (!readCookie(CSRF_COOKIE)) await fetch("/api/auth/me")
  return readCookie(CSRF_COOKIE) ?? ""
}

/** Calls the API with the session cookie, adding the CSRF token to requests that change data. */
export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers)
  if (init.body) headers.set("Content-Type", "application/json")
  if (!SAFE_METHODS.has(init.method ?? "GET")) headers.set("X-XSRF-TOKEN", await csrfToken())
  return fetch(path, { ...init, headers, credentials: "same-origin" })
}

/** Reads the API's error message, with a fallback for responses that aren't JSON. */
export async function errorMessage(res: Response): Promise<string> {
  const body = await res.json().catch(() => null)
  return body?.message ?? `Something went wrong (error ${res.status}). Please try again.`
}
