import { Button } from "@/components/ui/button"

export function Hero() {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-12 md:pt-20">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-medium tracking-widest uppercase text-muted-foreground">
          Limited Drops. Seasonal Edits. Always On Trend.
        </p>
        <h1 className="mt-4 text-balance font-serif text-5xl leading-[1.05] tracking-tight text-foreground md:text-7xl">
          High-Velocity Drops. Shifting with the Culture.
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
          From upcoming calendar seasons to viral internet moments, we stock limited-run print goods
          when they matter — and clear them out when they&apos;re gone.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button
            size="lg"
            className="rounded-none bg-black px-8 text-white transition-all hover:bg-neutral-900 dark:bg-white dark:text-black dark:hover:bg-neutral-100"
          >
            <a href="/collection/back-to-school">Shop the Drop</a>
          </Button>
          <Button size="lg" variant="outline" className="rounded-none px-8">
            <a href="/collection/viral-drops">Trending Now</a>
          </Button>
        </div>
      </div>

      {/* Full-width editorial band — no hero image dependency */}
      <div className="mt-12 grid grid-cols-3 gap-px overflow-hidden border border-border bg-border">
        <a
          href="/collection/back-to-school"
          className="group relative flex aspect-[3/4] flex-col justify-end bg-secondary/40 p-6 transition-colors hover:bg-secondary/60"
        >
          <span className="text-[10px] font-medium tracking-widest uppercase text-muted-foreground">Seasonal</span>
          <span className="mt-1 font-serif text-xl leading-snug text-foreground">Back to School</span>
        </a>
        <a
          href="/collection/viral-drops"
          className="group relative flex aspect-[3/4] flex-col justify-end bg-foreground p-6 transition-opacity hover:opacity-90"
        >
          <span className="text-[10px] font-medium tracking-widest uppercase text-background/60">Trending Now</span>
          <span className="mt-1 font-serif text-xl leading-snug text-background">Viral Drops</span>
        </a>
        <a
          href="/collection/essentials"
          className="group relative flex aspect-[3/4] flex-col justify-end bg-secondary/40 p-6 transition-colors hover:bg-secondary/60"
        >
          <span className="text-[10px] font-medium tracking-widest uppercase text-muted-foreground">Always On</span>
          <span className="mt-1 font-serif text-xl leading-snug text-foreground">Essentials</span>
        </a>
      </div>
    </section>
  )
}
