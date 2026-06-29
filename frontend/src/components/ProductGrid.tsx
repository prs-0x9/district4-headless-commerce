const PRODUCTS = [
  {
    id: "d4-tee-001",
    name: "VOID DROP-SHOULDER TEE",
    category: "T-SHIRT",
    price: "$85",
    color: "VOID BLACK",
    weight: "320GSM",
  },
  {
    id: "d4-tee-002",
    name: "CONCRETE DROP-SHOULDER TEE",
    category: "T-SHIRT",
    price: "$85",
    color: "CONCRETE GREY",
    weight: "320GSM",
  },
  {
    id: "d4-hood-001",
    name: "MONUMENT HOODIE",
    category: "HOODIE",
    price: "$165",
    color: "VOID BLACK",
    weight: "500GSM",
  },
  {
    id: "d4-hood-002",
    name: "MONUMENT HOODIE — ASH",
    category: "HOODIE",
    price: "$165",
    color: "WASHED ASH",
    weight: "500GSM",
  },
];

export default function ProductGrid() {
  return (
    <section id="collection" className="bg-black px-8 py-24 border-t border-[#1c1c1c]">
      <div className="flex items-end justify-between mb-16 max-w-7xl mx-auto">
        <h2
          className="text-[clamp(3rem,6vw,6rem)] leading-none text-white uppercase"
          style={{ fontFamily: "var(--font-bebas)" }}
        >
          SS26
          <br />
          <span className="text-[#2e2e2e]">COLLECTION</span>
        </h2>
        <p className="text-[11px] tracking-[0.2em] text-[#6e6e6e]">
          4 PIECES / DROP 001
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[#1c1c1c] max-w-7xl mx-auto">
        {PRODUCTS.map((product) => (
          <div
            key={product.id}
            className="group relative bg-black p-6 flex flex-col gap-4 cursor-pointer hover:bg-[#0a0a0a] transition-colors duration-300"
          >
            {/* placeholder image block */}
            <div className="aspect-[3/4] bg-[#0a0a0a] border border-[#1c1c1c] relative overflow-hidden">
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                <div className="w-16 h-16 border border-[#2e2e2e]" />
                <span className="text-[9px] tracking-[0.25em] text-[#2e2e2e]">
                  IMAGE COMING SOON
                </span>
              </div>
              <div className="absolute top-3 left-3 text-[9px] tracking-[0.2em] text-[#6e6e6e]">
                {product.weight}
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-[9px] tracking-[0.25em] text-[#6e6e6e]">
                {product.category}
              </span>
              <h3 className="text-[12px] tracking-[0.1em] text-white leading-tight">
                {product.name}
              </h3>
              <span className="text-[10px] tracking-[0.15em] text-[#6e6e6e]">
                {product.color}
              </span>
            </div>

            <div className="flex items-center justify-between mt-auto">
              <span className="text-[13px] tracking-[0.1em] text-white">
                {product.price}
              </span>
              <button className="text-[9px] tracking-[0.2em] text-[#6e6e6e] border border-[#2e2e2e] px-3 py-1.5 hover:border-white hover:text-white transition-colors duration-200 opacity-0 group-hover:opacity-100">
                ADD
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
