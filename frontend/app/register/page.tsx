"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { useAuth } from "@/lib/authStore"
import { apiUrl } from "@/lib/api"

const INPUT_CLS =
  "w-full border border-input bg-transparent px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"

export default function RegisterPage() {
  const { login } = useAuth()
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    const fd = new FormData(e.currentTarget)
    const firstName = (fd.get("firstName") as string).trim()
    const lastName = (fd.get("lastName") as string).trim()
    const email = (fd.get("email") as string).trim()
    const password = fd.get("password") as string
    const confirmPassword = fd.get("confirmPassword") as string

    if (password !== confirmPassword) {
      setError("Passwords do not match.")
      setSubmitting(false)
      return
    }

    try {
      const res = await fetch(apiUrl("/api/auth/register"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName, lastName, email, password }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.message ?? `Error ${res.status}`)
      }

      login(data)
      router.push("/")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed. Please try again.")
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
              Join District 4
            </p>
            <h1 className="mt-3 font-serif text-3xl tracking-tight text-foreground">
              Create account
            </h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <input
                name="firstName"
                type="text"
                required
                placeholder="First name"
                autoComplete="given-name"
                className={INPUT_CLS}
              />
              <input
                name="lastName"
                type="text"
                required
                placeholder="Last name"
                autoComplete="family-name"
                className={INPUT_CLS}
              />
            </div>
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
              minLength={8}
              placeholder="Password (min. 8 characters)"
              autoComplete="new-password"
              className={INPUT_CLS}
            />
            <input
              name="confirmPassword"
              type="password"
              required
              placeholder="Confirm password"
              autoComplete="new-password"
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
              {submitting ? "Processing…" : "Create account"}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-muted-foreground">
            Already have an account?{" "}
            <a
              href="/login"
              className="text-foreground underline underline-offset-2 hover:opacity-70"
            >
              Sign in
            </a>
          </p>

        </div>
      </main>
      <Footer />
    </div>
  )
}
