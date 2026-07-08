import { Button } from "@/components/ui/button"

const COLUMNS = [
  {
    title: "Shop",
    links: [
      { label: "New Arrivals", href: "/collection/essentials" },
      { label: "Back to School", href: "/collection/back-to-school" },
      { label: "Viral Drops", href: "/collection/viral-drops" },
      { label: "Essentials", href: "/collection/essentials" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "FAQ", href: "/faq" },
      { label: "Shipping", href: "/faq" },
      { label: "Returns", href: "/faq" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
    ],
  },
]

export function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 py-16">
        {/* Newsletter */}
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance font-serif text-3xl tracking-tight text-foreground md:text-4xl">
            Join the District
          </h2>
          <p className="mx-auto mt-3 max-w-md text-pretty leading-relaxed text-muted-foreground">
            Be first to new drops, restocks, and members-only offers.
          </p>
          <form className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row">
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              required
              placeholder="you@email.com"
              className="h-11 flex-1 rounded-none border border-input bg-card px-5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
            />
            <Button type="submit" className="h-11 rounded-none bg-black px-6 text-white transition-all hover:bg-neutral-900 dark:bg-white dark:text-black dark:hover:bg-neutral-100">
              Subscribe
            </Button>
          </form>
        </div>

        {/* Link columns */}
        <div className="mt-16 grid grid-cols-2 gap-8 text-center sm:grid-cols-4 sm:text-left">
          <div className="col-span-2 sm:col-span-1">
            <span className="font-serif text-2xl tracking-tight text-foreground">District4</span>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Seasonal drops, viral moments, and everyday essentials — shipped direct from production.
            </p>
          </div>
          {COLUMNS.map((column) => (
            <div key={column.title}>
              <h3 className="text-sm font-semibold text-foreground">{column.title}</h3>
              <ul className="mt-4 space-y-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 text-sm text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} District4. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="transition-colors hover:text-foreground">Privacy</a>
            <a href="#" className="transition-colors hover:text-foreground">Terms</a>
            <a href="#" className="transition-colors hover:text-foreground">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
