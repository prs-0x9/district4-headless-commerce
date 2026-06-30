"use client";

import { Elements } from "@stripe/react-stripe-js";
import { loadStripe, type StripeElementsOptions } from "@stripe/stripe-js";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import CheckoutForm from "./CheckoutForm";
import { formatPrice } from "@/lib/api";
import { useCartStore } from "@/store/cartStore";

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? ""
);

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

interface IntentState {
  clientSecret: string | null;
  loading: boolean;
  error: string | null;
}

export default function CheckoutClient() {
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);

  // Snapshot items at mount — PaymentIntent is created once; cart changes
  // after this point should not mutate the in-flight payment amount.
  const itemsRef = useRef(items);

  const [intent, setIntent] = useState<IntentState>({
    clientSecret: null,
    loading: true,
    error: null,
  });
  const [stockError, setStockError] = useState<string | null>(null);

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  useEffect(() => {
    const snapshot = itemsRef.current;

    if (snapshot.length === 0) {
      setIntent({ clientSecret: null, loading: false, error: "Your cart is empty." });
      return;
    }

    fetch(`${API_BASE}/api/checkout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: snapshot.map((i) => ({
          productId: i.productId,
          variantId: i.variantId,
          quantity: i.quantity,
        })),
      }),
    })
      .then((res) => {
        // 422 = out-of-stock intercepted by the backend inventory check
        if (res.status === 422) {
          return res.json().then((d) => {
            setStockError(d.error ?? "ITEM_OUT_OF_STOCK");
            setIntent({ clientSecret: null, loading: false, error: null });
            return Promise.reject("out_of_stock");
          });
        }
        if (!res.ok)
          return res.json().then((d) => Promise.reject(d.error ?? res.statusText));
        return res.json();
      })
      .then((data) => {
        setIntent({ clientSecret: data.clientSecret, loading: false, error: null });
      })
      .catch((err) => {
        if (err === "out_of_stock") return; // already handled via setStockError
        setIntent({ clientSecret: null, loading: false, error: String(err) });
      });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const appearance: StripeElementsOptions["appearance"] = {
    theme: "night",
    variables: {
      colorBackground: "#000000",
      colorText: "#ffffff",
      colorTextSecondary: "#6e6e6e",
      colorTextPlaceholder: "#2e2e2e",
      colorDanger: "#ef4444",
      fontFamily: "Inter, system-ui, sans-serif",
      fontSizeBase: "12px",
      borderRadius: "0px",
      colorPrimary: "#ffffff",
      colorIcon: "#6e6e6e",
    },
    rules: {
      ".Input": {
        border: "1px solid #1c1c1c",
        backgroundColor: "#000000",
        color: "#ffffff",
        padding: "12px",
        letterSpacing: "0.05em",
      },
      ".Input:focus": {
        border: "1px solid #ffffff",
        boxShadow: "none",
        outline: "none",
      },
      ".Label": {
        color: "#6e6e6e",
        fontSize: "9px",
        letterSpacing: "0.2em",
        textTransform: "uppercase",
        marginBottom: "6px",
      },
      ".Tab": {
        border: "1px solid #1c1c1c",
        backgroundColor: "#000000",
        color: "#6e6e6e",
      },
      ".Tab--selected": {
        border: "1px solid #ffffff",
        color: "#ffffff",
        backgroundColor: "#000000",
        boxShadow: "none",
      },
      ".Tab:hover": { color: "#ffffff" },
    },
  };

  return (
    <>
      {/* ── Stock error banner ─────────────────────────────────────────────
          Appears fixed at the top when the backend 422s with ITEM_OUT_OF_STOCK.
          Sits above the nav (z-[80]) so it can't be missed.              */}
      {stockError && (
        <div className="fixed top-0 left-0 right-0 z-[80] bg-white text-black flex items-center justify-between px-8 py-4 border-b border-[#d4d4d4]">
          <p className="text-[11px] tracking-[0.3em] uppercase">
            STOCK ERROR: CHOSEN GARMENT IS CURRENTLY UNAVAILABLE
          </p>
          <button
            onClick={() => setStockError(null)}
            aria-label="Dismiss"
            className="text-[11px] tracking-[0.2em] ml-8 shrink-0 hover:opacity-60 transition-opacity"
          >
            ✕
          </button>
        </div>
      )}

    <section className="min-h-[calc(100vh-80px)] pt-32 pb-24 px-8">
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-16 items-start">

        {/* ── Left: order summary ──────────────────────────────────────────── */}
        <div className="flex flex-col gap-12">
          <div>
            <p className="text-[11px] tracking-[0.3em] text-[#6e6e6e] mb-4">
              YOUR ORDER
            </p>
            <h1
              className="text-[clamp(3rem,7vw,7rem)] leading-none text-white uppercase"
              style={{ fontFamily: "var(--font-bebas)" }}
            >
              CHECK
              <br />
              <span className="text-[#2e2e2e]">OUT</span>
            </h1>
          </div>

          {/* Cart items */}
          {items.length > 0 && (
            <div className="border border-[#1c1c1c] divide-y divide-[#1c1c1c]">
              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.variantId}`}
                  className="flex items-stretch"
                >
                  <div className="w-16 shrink-0 bg-[#0a0a0a] border-r border-[#1c1c1c] relative overflow-hidden">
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
                        <div className="w-6 h-6 border border-[#2e2e2e]" />
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col justify-center gap-1 px-5 py-4 flex-1">
                    <span className="text-[11px] tracking-[0.1em] text-white uppercase">
                      {item.title}
                    </span>
                    <span className="text-[9px] tracking-[0.15em] text-[#6e6e6e]">
                      {[item.color?.toUpperCase(), item.size?.toUpperCase()]
                        .filter(Boolean)
                        .join(" / ")}
                      {" · "}QTY {item.quantity}
                    </span>
                  </div>
                  <div className="flex items-center px-5 shrink-0">
                    <span className="text-[11px] tracking-[0.1em] text-white">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              ))}

              {/* Total row */}
              <div className="flex items-center justify-between px-5 py-4 bg-[#0a0a0a]">
                <span className="text-[9px] tracking-[0.2em] text-[#6e6e6e]">
                  TOTAL
                </span>
                <span className="text-[13px] tracking-[0.1em] text-white">
                  {formatPrice(total)}
                </span>
              </div>
            </div>
          )}

          {/* Policy notes */}
          <div className="flex flex-col gap-3 border-t border-[#1c1c1c] pt-8">
            {[
              "FREE STANDARD SHIPPING ON ALL ORDERS",
              "PRODUCTION TIME 3–5 BUSINESS DAYS",
              "RETURNS ACCEPTED WITHIN 30 DAYS",
            ].map((note) => (
              <p key={note} className="text-[9px] tracking-[0.2em] text-[#2e2e2e]">
                — {note}
              </p>
            ))}
          </div>
        </div>

        {/* ── Right: payment form ──────────────────────────────────────────── */}
        <div className="flex flex-col gap-6">
          <div className="border-b border-[#1c1c1c] pb-4">
            <p className="text-[9px] tracking-[0.3em] text-[#6e6e6e]">PAYMENT</p>
          </div>

          {intent.loading && (
            <div className="flex items-center gap-3 py-12">
              <div className="w-4 h-px bg-[#2e2e2e] animate-pulse" />
              <span className="text-[10px] tracking-[0.25em] text-[#2e2e2e]">
                INITIALISING
              </span>
            </div>
          )}

          {intent.error && (
            <div className="border border-red-900 px-6 py-4">
              <p className="text-[11px] tracking-[0.15em] text-red-500">
                {intent.error}
              </p>
            </div>
          )}

          {intent.clientSecret && (
            <Elements
              stripe={stripePromise}
              options={{ clientSecret: intent.clientSecret, appearance }}
            >
              <CheckoutForm onSuccess={clearCart} />
            </Elements>
          )}
        </div>
      </div>
    </section>
    </>
  );
}
