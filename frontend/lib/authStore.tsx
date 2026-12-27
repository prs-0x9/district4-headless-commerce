"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { apiFetch } from "@/lib/api"

export interface UserSession {
  id: number
  email: string
  firstName: string
  lastName: string
  role: "CUSTOMER" | "ADMIN"
}

interface AuthContextType {
  session: UserSession | null
  /** False until the API has told us whether someone is signed in. */
  hydrated: boolean
  login: (session: UserSession) => void
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

/**
 * Tracks who is signed in for display only. The real session is an HttpOnly cookie that
 * scripts can't read, and the API checks it on every request.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<UserSession | null>(null)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    apiFetch("/api/auth/me")
      .then(async (res) => { if (res.status === 200) setSession(await res.json()) })
      .catch(() => {}) // API offline: browse as a visitor
      .finally(() => setHydrated(true))
  }, [])

  async function logout() {
    const res = await apiFetch("/api/auth/logout", { method: "POST" })
    if (!res.ok) throw new Error("Sign out failed")
    setSession(null)
  }

  return (
    <AuthContext.Provider value={{ session, hydrated, login: setSession, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}
