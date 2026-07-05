import Image from "next/image"
import { Button } from "@/components/ui/button"

export function Promo() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 md:py-28">
      <div className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
        <div className="relative order-2 aspect-square overflow-hidden rounded-3xl md:order-1">
          <Image
            src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=600"
            alt="A smartphone on a District4 MagSafe charging stand"
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
        <div className="order-1 text-center md:order-2 md:text-left">
          <p className="text-xs font-medium tracking-widest uppercase text-neutral-900 dark:text-neutral-100">
            Now in MagSafe
          </p>
          <h2 className="mt-4 text-balance font-serif text-4xl leading-tight tracking-tight text-foreground md:text-5xl">
            One base, endless looks
          </h2>
          <p className="mt-6 max-w-md text-pretty leading-relaxed text-muted-foreground md:mx-0 mx-auto">
            Swap tops in seconds and keep a strong MagSafe hold while you scroll, charge,
            and go. Comfortable grip, no compromises.
          </p>
          <div className="mt-8">
            <Button size="lg" className="rounded-none bg-black px-8 text-white hover:bg-neutral-900 dark:bg-white dark:text-black dark:hover:bg-neutral-100 transition-all">
              Shop MagSafe
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
