"use client";

import { useEffect, useState } from "react";
import { useCartStore } from "@/store/cartStore";
import CartDrawer from "./cart/CartDrawer";

export default function Nav() {
  const openCart = useCartStore((state) => state.openCart);
  const itemCount = useCartStore((state) =>
    state.items.reduce((sum, i) => sum + i.quantity, 0)
  );

  // Suppress cart count on the server and on the first client paint so the
  // hydrated HTML matches server HTML exactly. After mount, Zustand has
  // rehydrated from localStorage and the real count is safe to display.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-6 bg-black/80 backdrop-blur-sm border-b border-[#1c1c1c]">
        <span
          className="text-2xl tracking-[0.3em] text-white"
          style={{ fontFamily: "var(--font-bebas)" }}
        >
          DISTRICT 4
        </span>

        <div className="hidden md:flex items-center gap-10">
          {["COLLECTION", "LOOKBOOK", "ABOUT", "CONTACT"].map((label) => (
            <a
              key={label}
              href="#"
              className="text-[11px] tracking-[0.2em] text-[#d4d4d4] hover:text-white transition-colors duration-200"
            >
              {label}
            </a>
          ))}
        </div>

        <button
          onClick={openCart}
          className="text-[11px] tracking-[0.2em] border border-white px-5 py-2 hover:bg-white hover:text-black transition-colors duration-200"
        >
          CART{mounted && itemCount > 0 ? ` (${itemCount})` : ""}
        </button>
      </nav>

      {/* CartDrawer is anchored here so it's available on every page */}
      <CartDrawer />
    </>
  );
}
