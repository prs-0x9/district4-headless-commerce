import Image from "next/image"

const CATEGORIES = [
  { name: "Phone Cases", image: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?q=80&w=600" },
  { name: "Premium Textiles", image: "https://images.unsplash.com/photo-1608248597481-496100c8c836?q=80&w=600" },
]

export function Categories() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 md:py-28">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-balance font-serif text-4xl tracking-tight text-foreground md:text-5xl">
          Shop by category
        </h2>
        <p className="mx-auto mt-4 max-w-md text-pretty leading-relaxed text-muted-foreground">
          Precision-fit device protection and premium heavyweight goods, drop-shipped direct from production.
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2">
        {CATEGORIES.map((category) => (
          <a
            key={category.name}
            href="#"
            className="group relative aspect-[4/5] overflow-hidden rounded-3xl"
          >
            <Image
              src={category.image || "/placeholder.svg"}
              alt={category.name}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 via-foreground/0 to-foreground/0" />
            <span className="absolute inset-x-0 bottom-0 p-6 text-center font-serif text-2xl text-background">
              {category.name}
            </span>
          </a>
        ))}
      </div>
    </section>
  )
}
