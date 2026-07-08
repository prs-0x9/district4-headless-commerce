import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"

export const metadata = {
  title: "About — District4",
  description: "The story behind District4's seasonal drop model.",
}

const PILLARS = [
  {
    label: "Drop-Driven",
    body: "We don't carry permanent inventory. Every collection is timed to a cultural moment — a back-to-school season, a viral trend, a cultural shift. When the moment ends, the drop closes.",
  },
  {
    label: "Print-on-Demand",
    body: "No warehouses. No overstock. Every item is printed and shipped on demand, direct from production partners, so quality stays high and waste stays at zero.",
  },
  {
    label: "Always On Trend",
    body: "Our team monitors what's moving in culture in real time and builds collections around it — fast. If you see it in the store, it's relevant right now.",
  },
]

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main>
        {/* Hero */}
        <section className="mx-auto max-w-3xl px-4 py-20 text-center">
          <p className="text-xs font-medium tracking-widest uppercase text-muted-foreground">
            Our story
          </p>
          <h1 className="mt-4 text-balance font-serif text-5xl tracking-tight text-foreground md:text-6xl">
            Built for the moment.
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
            District4 is an agile seasonal drop store. We align every collection with cultural moments
            and seasonal edits — never stale, always relevant, always limited.
          </p>
        </section>

        {/* Divider */}
        <div className="border-t border-border" />

        {/* Pillars */}
        <section className="mx-auto max-w-7xl px-4 py-20">
          <div className="grid gap-px border border-border bg-border md:grid-cols-3">
            {PILLARS.map((p) => (
              <div key={p.label} className="bg-background px-8 py-10">
                <h2 className="font-serif text-2xl tracking-tight text-foreground">{p.label}</h2>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{p.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-border bg-secondary/30">
          <div className="mx-auto max-w-2xl px-4 py-20 text-center">
            <h2 className="font-serif text-3xl tracking-tight text-foreground md:text-4xl">
              Ready to explore the latest drop?
            </h2>
            <p className="mx-auto mt-4 max-w-md text-pretty leading-relaxed text-muted-foreground">
              New collections launch without warning. Subscribe to the newsletter so you never miss one.
            </p>
            <a
              href="/collection/viral-drops"
              className="mt-8 inline-flex items-center bg-foreground px-8 py-3.5 text-xs font-medium tracking-widest uppercase text-background transition-opacity hover:opacity-80"
            >
              See current drops
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
