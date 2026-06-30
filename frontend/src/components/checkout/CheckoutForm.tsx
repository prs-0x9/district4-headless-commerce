"use client";

import { PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { FormEvent, useState } from "react";

interface Props {
  onSuccess?: () => void;
}

export default function CheckoutForm({ onSuccess }: Props) {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [succeeded, setSucceeded] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!stripe || !elements) return;

    setProcessing(true);
    setError(null);

    const { error: confirmError, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/checkout/confirmed`,
      },
      // Keep user on-domain for card payments; only redirect when required (e.g. 3DS)
      redirect: "if_required",
    });

    if (confirmError) {
      setError(confirmError.message ?? "Payment failed. Please try again.");
      setProcessing(false);
      return;
    }

    if (paymentIntent?.status === "succeeded") {
      setSucceeded(true);
      onSuccess?.();
    }

    setProcessing(false);
  }

  if (succeeded) {
    return (
      <div className="flex flex-col items-start gap-6 py-16">
        <div className="w-8 h-px bg-white" />
        <p
          className="text-[clamp(2.5rem,5vw,5rem)] leading-none text-white"
          style={{ fontFamily: "var(--font-bebas)" }}
        >
          ORDER CONFIRMED
        </p>
        <p className="text-[11px] tracking-[0.2em] text-[#6e6e6e] max-w-xs">
          YOUR ORDER HAS BEEN RECEIVED AND SENT TO PRODUCTION. A CONFIRMATION
          EMAIL WILL FOLLOW.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-8">
      {/* Stripe Elements mounts here */}
      <div className="border border-[#1c1c1c] p-6">
        <PaymentElement
          options={{
            layout: "tabs",
          }}
        />
      </div>

      {error && (
        <p className="text-[11px] tracking-[0.15em] text-red-500 border border-red-900 px-4 py-3">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={!stripe || processing}
        className="w-full py-5 bg-white text-black text-[11px] tracking-[0.3em] hover:bg-[#d4d4d4] transition-colors duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {processing ? "PROCESSING..." : "CONFIRM ORDER"}
      </button>

      <p className="text-[9px] tracking-[0.2em] text-[#2e2e2e] text-center">
        PAYMENTS SECURED BY STRIPE. YOUR DATA IS NEVER STORED ON OUR SERVERS.
      </p>
    </form>
  );
}
