"use client";

import Image from "next/image";
import { type Product, formatPrice } from "@/lib/api";
import { useCartStore } from "@/store/cartStore";

// Cycling aspect ratios create staggered heights across masonry columns
const ASPECT_CLASSES = ["aspect-[3/4]", "aspect-square", "aspect-[4/5]"];

interface Props {
  products: Product[];
  total: number;
}

export default function ProductGrid({ products, total }: Props) {
  return (
    <section id="collection" className="bg-black border-t border-[#1c1c1c]">
      {/* Section header */}
      <div className="px-8 pt-24 pb-16 max-w-7xl mx-auto flex items-end justify-between">
        <h2
          className="text-[clamp(3rem,6vw,6rem)] leading-none text-white uppercase"
          style={{ fontFamily: "var(--font-bebas)" }}
        >
          SS26
          <br />
          <span className="text-[#2e2e2e]">COLLECTION</span>
        </h2>
        <p className="text-[11px] tracking-[0.2em] text-[#6e6e6e]">
          {total > 0 ? `${total} PIECES` : "CATALOG SYNC PENDING"} / DROP 001
        </p>
      </div>

      {products.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="px-8 pb-24 max-w-7xl mx-auto">
          {/* Brutalist masonry: CSS columns; bg-[#1c1c1c] bleeds through mb-px gaps */}
          <div
            className="columns-1 sm:columns-2 lg:columns-4 bg-[#1c1c1c]"
            style={{ columnGap: "1px" }}
          >
            {products.map((product, i) => (
              <div key={product.id} className="break-inside-avoid mb-px">
                <ProductCard product={product} index={i} />
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function ProductCard({ product, index }: { product: Product; index: number }) {
  const addItem = useCartStore((state) => state.addItem);
  const primaryVariant = product.variants?.[0] ?? null;
  const colorLabel = primaryVariant?.color?.toUpperCase() ?? null;
  const aspectClass = ASPECT_CLASSES[index % ASPECT_CLASSES.length];

  // available: treat missing/undefined as available for backward compat with cached data
  const isAvailable = primaryVariant?.available !== false;
  const soldOut = primaryVariant != null && !isAvailable;

  function handleAdd() {
    if (!primaryVariant || !isAvailable) return;
    addItem({
      productId: product.id,
      variantId: primaryVariant.id,
      title: product.title,
      price: product.price,
      imageUrl: product.imageUrl,
      size: primaryVariant.size,
      color: primaryVariant.color,
      available: isAvailable,
    });
  }

  return (
    <div className="group relative bg-black p-6 flex flex-col gap-4 cursor-pointer hover:bg-[#0a0a0a] transition-colors duration-300">
      {/* Image — desaturated at rest, full colour on hover */}
      <div
        className={`${aspectClass} bg-[#0a0a0a] border border-[#1c1c1c] relative overflow-hidden`}
      >
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover object-center grayscale group-hover:grayscale-0 transition-all duration-500"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
            <div className="w-16 h-16 border border-[#2e2e2e]" />
            <span className="text-[9px] tracking-[0.25em] text-[#2e2e2e]">
              NO IMAGE
            </span>
          </div>
        )}

        {product.variants.length > 0 && (
          <div className="absolute top-3 left-3 text-[9px] tracking-[0.2em] text-[#6e6e6e]">
            {product.variants.length} VARIANTS
          </div>
        )}
      </div>

      {/* Title + colour */}
      <div className="flex flex-col gap-1">
        <h3 className="text-[12px] tracking-[0.1em] text-white leading-tight uppercase">
          {product.title}
        </h3>
        {colorLabel && (
          <span className="text-[10px] tracking-[0.15em] text-[#6e6e6e]">
            {colorLabel}
          </span>
        )}
      </div>

      {/* Price + add-to-cart */}
      <div className="flex items-center justify-between mt-auto">
        <span className="text-[13px] tracking-[0.1em] text-white">
          {product.price > 0 ? formatPrice(product.price) : "—"}
        </span>
        {soldOut ? (
          // Always visible — user needs to know this size is unavailable
          <span className="text-[9px] tracking-[0.2em] text-[#2e2e2e] border border-[#1c1c1c] px-3 py-1.5 opacity-50 cursor-not-allowed select-none">
            [ SOLD OUT ]
          </span>
        ) : (
          <button
            onClick={handleAdd}
            disabled={!primaryVariant}
            className="text-[9px] tracking-[0.2em] text-[#6e6e6e] border border-[#2e2e2e] px-3 py-1.5 hover:border-white hover:text-white transition-colors duration-200 opacity-0 group-hover:opacity-100 disabled:cursor-not-allowed"
          >
            ADD
          </button>
        )}
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="px-8 pb-24 max-w-7xl mx-auto">
      <div className="border border-[#1c1c1c] p-24 flex flex-col items-center justify-center gap-6 text-center">
        <div className="w-12 h-12 border border-[#2e2e2e]" />
        <p
          className="text-[clamp(2rem,4vw,4rem)] leading-none text-[#1c1c1c] uppercase"
          style={{ fontFamily: "var(--font-bebas)" }}
        >
          CATALOG EMPTY
        </p>
        <p className="text-[11px] tracking-[0.2em] text-[#2e2e2e] max-w-xs">
          POST /API/PRODUCTS/SYNC TO PULL FROM PRINTIFY
        </p>
      </div>
    </div>
  );
}
