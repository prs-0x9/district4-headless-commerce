import Image from "next/image"
import { Button } from "@/components/ui/button"

export function Hero() {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-12 md:pt-16">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-medium tracking-widest uppercase text-neutral-900 dark:text-neutral-100">
          New Season
        </p>
        <h1 className="mt-4 text-balance font-serif text-5xl leading-[1.05] tracking-tight text-foreground md:text-7xl">
          Everyday carry, brightly reimagined
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
          Grips, cases, and MagSafe accessories designed to feel personal. Bold color,
          premium materials, built to move with you.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button size="lg" className="rounded-none bg-black px-8 text-white hover:bg-neutral-900 dark:bg-white dark:text-black dark:hover:bg-neutral-100 transition-all">
            Shop the drop
          </Button>
          <Button size="lg" variant="outline" className="rounded-none px-8">
            Explore collections
          </Button>
        </div>
      </div>

      <div className="relative mt-12 aspect-[16/10] w-full overflow-hidden rounded-3xl md:aspect-[16/7]">
        <Image
          src="/hero.png"
          alt="A person holding a smartphone with a colorful District4 grip"
          fill
          priority
          sizes="(max-width: 1280px) 100vw, 1280px"
          className="object-cover"
        />
      </div>
    </section>
  )
}
