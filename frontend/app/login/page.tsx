"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { useAuth } from "@/lib/authStore"
import { apiUrl } from "@/lib/api"

const INPUT_CLS =
  "w-full border border-input bg-transparent px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"

export default function LoginPage() {
  const { login } = useAuth()
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    const fd = new FormData(e.currentTarget)
    const email = (fd.get("email") as string).trim()
    const password = fd.get("password") as string

    try {
      const res = await fetch(apiUrl("/api/auth/login"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.message ?? `Error ${res.status}`)
      }

      login(data)
      router.push("/")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="flex min-h-[70vh] items-center justify-center px-4 py-16">
        <div className="w-full max-w-sm">

          <div className="mb-8 text-center">
            <p className="text-xs font-medium tracking-widest uppercase text-muted-foreground">
              Welcome back
            </p>
            <h1 className="mt-3 font-serif text-3xl tracking-tight text-foreground">
              Sign in
            </h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              name="email"
              type="email"
              required
              placeholder="Email"
              autoComplete="email"
              className={INPUT_CLS}
            />
            <input
              name="password"
              type="password"
              required
              placeholder="Password"
              autoComplete="current-password"
              className={INPUT_CLS}
            />

            {error && (
              <p className="text-center text-xs text-destructive">{error}</p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 bg-foreground py-3.5 text-xs font-medium tracking-widest uppercase text-background transition-opacity hover:opacity-80 disabled:opacity-40"
            >
              {submitting && (
                <span className="size-3 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent" />
              )}
              {submitting ? "Processing…" : "Sign in"}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-muted-foreground">
            Don&apos;t have an account?{" "}
            <a
              href="/register"
              className="text-foreground underline underline-offset-2 hover:opacity-70"
            >
              Create one
            </a>
          </p>

        </div>
      </main>
      <Footer />
    </div>
  )
}
