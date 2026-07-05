const STATS = [
  { value: "150K", label: "in donations of cash and product" },
  { value: "15%", label: "of packaging made with recycled materials" },
  { value: "20M", label: "grips sold, for fewer dropped phones" },
  { value: "1M+", label: "happy customers across the district" },
]

export function Impact() {
  return (
    <section className="border-y border-border bg-secondary/40 py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance font-serif text-4xl tracking-tight text-foreground md:text-5xl">
            More than accessories
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-pretty leading-relaxed text-muted-foreground">
            We go beyond making better phone gear. We aim to make better everyday moments,
            for people and the planet.
          </p>
        </div>

        <div className="mx-auto mt-14 grid max-w-4xl grid-cols-2 gap-8 lg:grid-cols-4">
          {STATS.map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="font-serif text-4xl text-accent md:text-5xl">{stat.value}</p>
              <p className="mx-auto mt-3 max-w-[12rem] text-sm leading-relaxed text-muted-foreground">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
