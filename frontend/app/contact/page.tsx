"use client"

import { useState } from "react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"

const INPUT_CLS =
  "w-full border border-input bg-transparent px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"

export default function ContactPage() {
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSubmitting(true)
    // Simulate send — wire to a real endpoint when ready
    setTimeout(() => {
      setSent(true)
      setSubmitting(false)
    }, 800)
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="mx-auto max-w-2xl px-4 py-20">
        <div className="mb-10 text-center">
          <p className="text-xs font-medium tracking-widest uppercase text-muted-foreground">
            Get in touch
          </p>
          <h1 className="mt-3 font-serif text-4xl tracking-tight text-foreground md:text-5xl">
            Contact us
          </h1>
          <p className="mx-auto mt-4 max-w-md text-pretty leading-relaxed text-muted-foreground">
            Drop us a message and we&apos;ll get back to you within one business day.
          </p>
        </div>

        {sent ? (
          <div className="border border-border bg-secondary/30 px-8 py-12 text-center">
            <p className="font-serif text-2xl text-foreground">Message received.</p>
            <p className="mt-3 text-sm text-muted-foreground">We&apos;ll be in touch within one business day.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <input
                name="name"
                type="text"
                required
                placeholder="Name"
                autoComplete="name"
                className={INPUT_CLS}
              />
              <input
                name="email"
                type="email"
                required
                placeholder="Email"
                autoComplete="email"
                className={INPUT_CLS}
              />
            </div>
            <input
              name="subject"
              type="text"
              required
              placeholder="Subject"
              className={INPUT_CLS}
            />
            <textarea
              name="message"
              required
              rows={6}
              placeholder="Your message…"
              className={`${INPUT_CLS} resize-none`}
            />
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 bg-foreground py-3.5 text-xs font-medium tracking-widest uppercase text-background transition-opacity hover:opacity-80 disabled:opacity-40"
            >
              {submitting && (
                <span className="size-3 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent" />
              )}
              {submitting ? "Sending…" : "Send message"}
            </button>
          </form>
        )}
      </main>
      <Footer />
    </div>
  )
}
