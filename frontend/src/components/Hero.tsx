export default function Hero() {
  return (
    <section className="relative flex flex-col items-start justify-end min-h-screen px-8 pb-20 pt-32 overflow-hidden bg-black">
      {/* stark vertical rule */}
      <div className="absolute left-0 top-0 bottom-0 w-px bg-[#1c1c1c]" />

      {/* background texture lines */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="absolute top-0 bottom-0 w-px bg-[#0d0d0d]"
            style={{ left: `${(i + 1) * 16.666}%` }}
          />
        ))}
      </div>

      <div className="relative z-10 max-w-6xl">
        <p className="text-[11px] tracking-[0.3em] text-[#d4d4d4] mb-8">
          SS26 — HEAVYWEIGHT DROP COLLECTION
        </p>

        <h1
          className="text-[clamp(5rem,14vw,13rem)] leading-none text-white uppercase"
          style={{ fontFamily: "var(--font-bebas)", letterSpacing: "0.02em" }}
        >
          BUILT
          <br />
          <span className="text-[#d4d4d4]">FOR</span>
          <br />
          WEIGHT
        </h1>

        <p className="mt-10 max-w-sm text-[13px] leading-7 tracking-wider text-[#6e6e6e] uppercase">
          320gsm heavyweight cotton. Drop-shoulder construction.
          Garment-dyed. Structured to outlast trends.
        </p>

        <div className="flex items-center gap-6 mt-12">
          <a
            href="#collection"
            className="text-[11px] tracking-[0.25em] bg-white text-black px-8 py-4 hover:bg-[#d4d4d4] transition-colors duration-200"
          >
            SHOP NOW
          </a>
          <a
            href="#"
            className="text-[11px] tracking-[0.25em] text-[#d4d4d4] hover:text-white transition-colors duration-200 underline underline-offset-4"
          >
            VIEW LOOKBOOK
          </a>
        </div>
      </div>

      {/* drop number indicator */}
      <div className="absolute bottom-8 right-8 text-[10px] tracking-[0.3em] text-[#2e2e2e]">
        DROP 001 / 2026
      </div>
    </section>
  );
}
