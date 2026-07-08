const EDITIONS = [
  {
    label: "Back to School Essentials",
    eyebrow: "Back to School",
    description: "Customizable notebooks, insulated water bottles, laptop sleeves, and commuter-ready backpacks — everything the new semester demands.",
    href: "/collection/back-to-school",
    image: "https://images.unsplash.com/photo-1517842645767-c639042777db?q=80&w=800",
    imageAlt: "Minimal notebook and stationery flat lay",
    dark: false,
  },
  {
    label: "Viral & Trending Drops",
    eyebrow: "Viral Drops",
    description: "Limited die-cut stickers, minimalist desk mats, and trending accessories built around the internet's current obsession. Gone when the moment passes.",
    href: "/collection/viral-drops",
    image: "https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?q=80&w=800",
    imageAlt: "Minimalist desk mat and water bottle lifestyle setup",
    dark: true,
  },
]

export function Categories() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 md:py-28">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-balance font-serif text-4xl tracking-tight text-foreground md:text-5xl">
          Explore Current Editions
        </h2>
        <p className="mx-auto mt-4 max-w-md text-pretty leading-relaxed text-muted-foreground">
          From back-to-school gear to viral internet drops, explore our limited releases before they&apos;re gone.
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2">
        {EDITIONS.map((edition) => (
          <a
            key={edition.label}
            href={edition.href}
            className="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden"
          >
            {/* Background image */}
            <img
              src={edition.image}
              alt={edition.imageAlt}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/20 to-transparent" />
            {/* Text */}
            <div className="relative p-8">
              <span className="text-[10px] font-medium tracking-widest uppercase text-background/70">
                {edition.eyebrow}
              </span>
              <h3 className="mt-2 font-serif text-3xl tracking-tight text-background">
                {edition.label}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-background/70">
                {edition.description}
              </p>
              <span className="mt-6 inline-block text-xs font-medium tracking-widest uppercase text-background underline underline-offset-4">
                Shop the edit →
              </span>
            </div>
          </a>
        ))}
      </div>
    </section>
  )
}
