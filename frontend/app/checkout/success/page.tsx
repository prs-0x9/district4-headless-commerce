import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"

export default function CheckoutSuccessPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="flex min-h-[65vh] flex-col items-center justify-center px-4 text-center">
        <p className="text-xs font-medium tracking-widest uppercase text-muted-foreground">
          Order Confirmed
        </p>
        <h1 className="mt-4 font-serif text-5xl tracking-tight text-foreground md:text-6xl">
          Thank you.
        </h1>
        <p className="mx-auto mt-6 max-w-sm text-pretty leading-relaxed text-muted-foreground">
          Your order has been placed and is being prepared. A confirmation will be on its way shortly.
        </p>
        <a
          href="/"
          className="mt-12 border border-foreground px-10 py-3 text-xs font-medium tracking-widest uppercase text-foreground transition-colors hover:bg-foreground hover:text-background"
        >
          Continue Shopping
        </a>
      </main>
      <Footer />
    </div>
  )
}
