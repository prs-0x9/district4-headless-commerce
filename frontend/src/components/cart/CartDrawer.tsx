"use client";

import Image from "next/image";
import Link from "next/link";
import { useCartStore, type CartItem } from "@/store/cartStore";
import { formatPrice } from "@/lib/api";

export default function CartDrawer() {
  const { items, isOpen, closeCart, removeItem, updateQuantity, setQuantity } =
    useCartStore();

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm"
          onClick={closeCart}
        />
      )}

      {/* Slide-out panel */}
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-md z-[70] bg-black border-l border-[#1c1c1c] flex flex-col transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-6 border-b border-[#1c1c1c] shrink-0">
          <div>
            <p className="text-[9px] tracking-[0.3em] text-[#6e6e6e]">
              YOUR CART
            </p>
            <p className="text-[11px] tracking-[0.15em] text-white mt-0.5">
              {itemCount} {itemCount === 1 ? "ITEM" : "ITEMS"}
            </p>
          </div>
          <button
            onClick={closeCart}
            className="text-[10px] tracking-[0.2em] text-[#6e6e6e] hover:text-white transition-colors border border-[#1c1c1c] hover:border-white px-4 py-2"
          >
            CLOSE
          </button>
        </div>

        {/* Items list */}
        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 px-8">
              <div className="w-12 h-12 border border-[#2e2e2e]" />
              <p className="text-[10px] tracking-[0.2em] text-[#2e2e2e]">
                CART IS EMPTY
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#1c1c1c]">
              {items.map((item) => (
                <CartRow
                  key={`${item.productId}-${item.variantId}`}
                  item={item}
                  onRemove={() => removeItem(item.productId, item.variantId)}
                  onDecrement={() =>
                    updateQuantity(item.productId, item.variantId, -1)
                  }
                  onIncrement={() =>
                    updateQuantity(item.productId, item.variantId, 1)
                  }
                  onSetQuantity={(n) =>
                    setQuantity(item.productId, item.variantId, n)
                  }
                />
              ))}
            </div>
          )}
        </div>

        {/* Footer — total + checkout */}
        {items.length > 0 && (
          <div className="border-t border-[#1c1c1c] px-8 py-6 flex flex-col gap-5 shrink-0">
            <div className="flex items-center justify-between">
              <span className="text-[11px] tracking-[0.2em] text-[#6e6e6e]">
                SUBTOTAL
              </span>
              <span className="text-[13px] tracking-[0.1em] text-white">
                {formatPrice(total)}
              </span>
            </div>

            <Link
              href="/checkout"
              onClick={closeCart}
              className="w-full py-5 bg-white text-black text-[11px] tracking-[0.3em] text-center hover:bg-[#d4d4d4] transition-colors duration-200 block"
            >
              CHECKOUT
            </Link>

            <p className="text-[9px] tracking-[0.2em] text-[#2e2e2e] text-center">
              SHIPPING + TAXES CALCULATED AT CHECKOUT
            </p>
          </div>
        )}
      </div>
    </>
  );
}

function CartRow({
  item,
  onRemove,
  onDecrement,
  onIncrement,
  onSetQuantity,
}: {
  item: CartItem;
  onRemove: () => void;
  onDecrement: () => void;
  onIncrement: () => void;
  onSetQuantity: (n: number) => void;
}) {
  return (
    <div className="flex gap-4 px-8 py-5">
      {/* Thumbnail */}
      <div className="w-16 h-20 shrink-0 bg-[#0a0a0a] border border-[#1c1c1c] relative overflow-hidden">
        {item.imageUrl ? (
          <Image
            src={item.imageUrl}
            alt={item.title}
            fill
            sizes="64px"
            className="object-cover object-center"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-5 h-5 border border-[#2e2e2e]" />
          </div>
        )}
      </div>

      {/* Details */}
      <div className="flex-1 flex flex-col gap-2 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[10px] tracking-[0.1em] text-white leading-tight uppercase truncate">
            {item.title}
          </p>
          <button
            onClick={onRemove}
            aria-label="Remove item"
            className="text-[#2e2e2e] hover:text-white transition-colors shrink-0 leading-none"
          >
            ✕
          </button>
        </div>

        {(item.size || item.color) && (
          <p className="text-[9px] tracking-[0.15em] text-[#6e6e6e]">
            {[item.color?.toUpperCase(), item.size?.toUpperCase()]
              .filter(Boolean)
              .join(" / ")}
          </p>
        )}

        <div className="flex items-center justify-between mt-auto">
          {/* Qty controls — buttons for ±1, editable input for direct entry */}
          <div className="flex items-center border border-[#1c1c1c]">
            <button
              onClick={onDecrement}
              aria-label="Decrease quantity"
              className="w-7 h-7 text-[#6e6e6e] hover:text-white hover:bg-[#0a0a0a] transition-colors text-[12px] leading-none"
            >
              −
            </button>
            <input
              type="number"
              min={1}
              max={99}
              value={item.quantity}
              onChange={(e) => {
                const n = parseInt(e.target.value, 10);
                if (!isNaN(n)) onSetQuantity(n);
              }}
              aria-label="Quantity"
              className="w-9 text-center text-[10px] tracking-[0.1em] text-white bg-transparent border-none outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />
            <button
              onClick={onIncrement}
              aria-label="Increase quantity"
              className="w-7 h-7 text-[#6e6e6e] hover:text-white hover:bg-[#0a0a0a] transition-colors text-[12px] leading-none"
            >
              +
            </button>
          </div>

          <span className="text-[11px] tracking-[0.1em] text-white">
            {formatPrice(item.price * item.quantity)}
          </span>
        </div>
      </div>
    </div>
  );
}
