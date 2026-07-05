"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

export interface UserSession {
  id: number
  email: string
  firstName: string
  lastName: string
}

interface AuthContextType {
  session: UserSession | null
  hydrated: boolean
  login: (session: UserSession) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

const SESSION_KEY = "d4-session"

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<UserSession | null>(null)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    const raw = localStorage.getItem(SESSION_KEY)
    if (raw) {
      try { setSession(JSON.parse(raw)) } catch {}
    }
    setHydrated(true)
  }, [])

  function login(s: UserSession) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(s))
    setSession(s)
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY)
    setSession(null)
  }

  return (
    <AuthContext.Provider value={{ session, hydrated, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}
