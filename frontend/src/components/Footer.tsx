export default function Footer() {
  return (
    <footer className="bg-black border-t border-[#1c1c1c] px-8 py-16">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
        <div>
          <span
            className="text-3xl tracking-[0.3em] text-white"
            style={{ fontFamily: "var(--font-bebas)" }}
          >
            DISTRICT 4
          </span>
          <p className="mt-4 text-[11px] tracking-[0.15em] text-[#6e6e6e] leading-6 max-w-xs">
            Premium heavyweight streetwear. Built for permanence. Designed for
            the deliberate.
          </p>
        </div>

        <div className="flex flex-col gap-4">
          <h4 className="text-[9px] tracking-[0.3em] text-[#2e2e2e] uppercase">
            Navigate
          </h4>
          {["Collection", "Lookbook", "Sizing", "Shipping", "Returns"].map(
            (link) => (
              <a
                key={link}
                href="#"
                className="text-[11px] tracking-[0.15em] text-[#6e6e6e] hover:text-white transition-colors duration-200 w-fit"
              >
                {link.toUpperCase()}
              </a>
            )
          )}
        </div>

        <div className="flex flex-col gap-4">
          <h4 className="text-[9px] tracking-[0.3em] text-[#2e2e2e] uppercase">
            Stay Informed
          </h4>
          <p className="text-[11px] tracking-[0.1em] text-[#6e6e6e] leading-6">
            Early access to drops. Nothing else.
          </p>
          <div className="flex border border-[#2e2e2e]">
            <input
              type="email"
              placeholder="YOUR EMAIL"
              className="flex-1 bg-transparent px-4 py-3 text-[11px] tracking-[0.1em] text-white placeholder:text-[#2e2e2e] outline-none"
            />
            <button className="px-5 text-[11px] tracking-[0.2em] text-[#6e6e6e] hover:text-white hover:bg-[#0a0a0a] transition-colors duration-200 border-l border-[#2e2e2e]">
              JOIN
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto flex items-center justify-between mt-16 pt-8 border-t border-[#1c1c1c]">
        <span className="text-[9px] tracking-[0.2em] text-[#2e2e2e]">
          © 2026 DISTRICT 4. ALL RIGHTS RESERVED.
        </span>
        <span className="text-[9px] tracking-[0.2em] text-[#2e2e2e]">
          DROP 001 — SS26
        </span>
      </div>
    </footer>
  );
}
