"use client"

import { useState } from "react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"

interface FaqItem {
  q: string
  a: string
}

const FAQS: FaqItem[] = [
  {
    q: "How long does shipping take?",
    a: "Because every item is printed on demand, production typically takes 3–5 business days before dispatch. Standard shipping adds another 5–10 business days depending on your location. Expedited options are available at checkout.",
  },
  {
    q: "Do you ship internationally?",
    a: "Yes. We ship to most countries worldwide through our print partner network. International orders may be subject to local customs duties — these are the buyer's responsibility.",
  },
  {
    q: "What is your return policy?",
    a: "Since items are made to order, we only accept returns for products that arrive damaged, defective, or incorrect. Contact us within 7 days of delivery with a photo and we'll sort it out immediately.",
  },
  {
    q: "Can I cancel or change my order?",
    a: "Orders enter production quickly. Cancellations or changes can be made within 1 hour of placing the order. After that, the item is already being printed and we can't intervene.",
  },
  {
    q: "When do new drops happen?",
    a: "Drops are tied to cultural moments and seasonal edits — they happen without a fixed schedule. Subscribe to the newsletter at the bottom of any page to get notified before a drop goes live.",
  },
  {
    q: "How long does a drop stay live?",
    a: "Each drop has its own lifespan, ranging from 48 hours to a few weeks. Once it closes, those products are removed from the store. We don't do reprints.",
  },
  {
    q: "What materials are used?",
    a: "Products vary by type. Apparel uses 100% ring-spun cotton or cotton-polyester blends. Mugs are ceramic with a matte glaze. Cases are dual-layer polycarbonate. Each product page lists specific materials.",
  },
  {
    q: "Are the images on products print-accurate?",
    a: "We calibrate our mockups against real print samples. Minor colour variation between screen and print is inherent to the medium — if accurate colour match is critical, order a physical sample first.",
  },
]

function AccordionItem({ faq }: { faq: FaqItem }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="border-b border-border">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between py-5 text-left text-sm font-medium text-foreground transition-colors hover:text-foreground/70"
        aria-expanded={open}
      >
        <span>{faq.q}</span>
        <span className="ml-4 shrink-0 text-muted-foreground">{open ? "−" : "+"}</span>
      </button>
      {open && (
        <p className="pb-5 text-sm leading-relaxed text-muted-foreground">
          {faq.a}
        </p>
      )}
    </div>
  )
}

export default function FaqPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="mx-auto max-w-2xl px-4 py-20">
        <div className="mb-12 text-center">
          <p className="text-xs font-medium tracking-widest uppercase text-muted-foreground">
            Help Center
          </p>
          <h1 className="mt-3 font-serif text-4xl tracking-tight text-foreground md:text-5xl">
            Frequently asked questions
          </h1>
          <p className="mx-auto mt-4 max-w-md text-pretty leading-relaxed text-muted-foreground">
            Shipping, returns, drop calendars — everything you need to know.
          </p>
        </div>

        <div className="border-t border-border">
          {FAQS.map((faq) => (
            <AccordionItem key={faq.q} faq={faq} />
          ))}
        </div>

        <p className="mt-12 text-center text-sm text-muted-foreground">
          Can&apos;t find your answer?{" "}
          <a href="/contact" className="text-foreground underline underline-offset-2 hover:opacity-70">
            Contact us
          </a>
        </p>
      </main>
      <Footer />
    </div>
  )
}
