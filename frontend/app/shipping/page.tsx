import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"

const LAST_UPDATED = "July 7, 2026"

const TIMELINE = [
  { phase: "Print Production", days: "2–5 business days", detail: "Your item is manufactured by Printify after order confirmation. Custom print-on-demand production cannot be expedited." },
  { phase: "Standard Transit", days: "3–7 business days", detail: "Shipped via USPS, UPS, or FedEx depending on your region and item type. Carrier assignment is determined at the time of shipment." },
  { phase: "Total Estimate", days: "5–12 business days", detail: "From order placement to delivery under normal conditions. Peak seasons (holiday, back-to-school) may extend timelines." },
]

const SECTIONS = [
  {
    num: "01",
    title: "Print-on-Demand Production",
    body: [
      "Every item in the District4 catalog is manufactured specifically for your order by Printify, our print-on-demand production partner. Nothing is pre-stocked in a warehouse. This means your product is printed, finished, and quality-checked before it ships — which takes time.",
      "Standard production time is 2–5 business days from the moment your order is confirmed and payment clears. Production timelines can extend during high-demand periods, including seasonal drop launches, holiday windows, and any periods of elevated demand on Printify's production network.",
      "Once your order enters production, it cannot be cancelled or modified. Please review your shipping details and product selection carefully before submitting your order.",
    ],
  },
  {
    num: "02",
    title: "Shipping Methods and Transit Times",
    body: [
      "After production is complete, your item is handed off to a carrier for delivery. Standard shipping within the United States typically takes 3–7 business days from the ship date. You will receive a shipping confirmation email with a tracking number when your order leaves the production facility.",
      "Carrier selection (USPS, UPS, FedEx) is made by Printify based on your delivery address and the product type. We do not currently offer guaranteed expedited shipping — if this changes, it will be available as a paid option at checkout.",
      "Delivery to Alaska, Hawaii, US territories, and PO Boxes may require additional transit time. International shipping availability and timelines vary by destination; if international shipping is available for a given drop, it will be noted on the product page.",
    ],
  },
  {
    num: "03",
    title: "Order Tracking",
    body: [
      "Once your order ships, you will receive an email containing your carrier tracking number. You can use this number directly on the carrier's website (USPS.com, UPS.com, or FedEx.com) to follow your package in real time.",
      "If you have not received a tracking email within 7 business days of placing your order, contact us at support@district4.com with your order number. We will investigate with Printify and provide you with an update within 2 business days.",
    ],
  },
  {
    num: "04",
    title: "Sales Are Final — Drop Collection Policy",
    body: [
      "Because District4 operates limited seasonal drops and every item is custom-manufactured on demand, all sales are final. We do not accept returns or exchanges for reasons including, but not limited to: size selection, color preference, change of mind, or ordering delay relative to a drop window closing.",
      "This policy exists because each item is produced solely for the buyer once the order is placed — there is no resaleable inventory to return items to. We encourage you to review size guides and product details carefully before completing your purchase.",
      "Drop collections are limited by design. Once a collection closes, its products are archived. We cannot issue store credit in exchange for a return on an archived collection item.",
    ],
  },
  {
    num: "05",
    title: "Defective or Damaged Items",
    body: [
      "If your item arrives with a manufacturing defect (significant print misalignment, incorrect color versus the product listing, missing or incorrect item) or is visibly damaged due to carrier handling, we will replace it or issue a full refund — at no cost to you.",
      "To open a defect or damage claim, email support@district4.com within 14 days of your delivery date. Include your order number and at least two clear photographs showing the defect or damage. Claims submitted after 14 days may not be accepted.",
      "Carrier delays, minor print variation within manufacturing tolerance, and cosmetic differences from on-screen rendering (due to monitor calibration differences) are not considered defects and do not qualify for replacement or refund.",
    ],
  },
  {
    num: "06",
    title: "Carrier Delays and Acts Outside Our Control",
    body: [
      "Once your order leaves the production facility and is in the carrier's possession, District4 has no ability to influence delivery speed or resolve carrier-side delays. Events including severe weather, carrier network disruptions, customs processing, strikes, or other acts outside our control may delay delivery beyond our estimates.",
      "In these situations, we ask for your patience. We will do our best to assist you in tracking your package and escalating with the carrier if a delivery is significantly overdue, but we are unable to issue refunds for carrier delays alone.",
    ],
  },
]

export default function ShippingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-16 md:py-24">

        <header className="mb-14 border-b border-border pb-10">
          <p className="text-xs font-medium tracking-widest uppercase text-muted-foreground">
            Support
          </p>
          <h1 className="mt-3 font-serif text-4xl tracking-tight text-foreground md:text-5xl">
            Shipping & Returns
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Every District4 item is custom-manufactured on demand and shipped directly from
            our production partner. Here's exactly what to expect from production through delivery.
          </p>
          <p className="mt-4 text-xs text-muted-foreground">
            Last updated: {LAST_UPDATED}
          </p>
        </header>

        {/* Timeline strip */}
        <div className="mb-14 grid gap-px border border-border bg-border sm:grid-cols-3">
          {TIMELINE.map(({ phase, days, detail }) => (
            <div key={phase} className="bg-background p-6">
              <p className="text-[10px] font-medium tracking-widest uppercase text-muted-foreground">
                {phase}
              </p>
              <p className="mt-2 font-serif text-2xl tracking-tight text-foreground">{days}</p>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{detail}</p>
            </div>
          ))}
        </div>

        <div className="space-y-14">
          {SECTIONS.map((section) => (
            <section key={section.num}>
              <div className="flex items-baseline gap-4">
                <span className="shrink-0 font-mono text-[10px] font-medium tracking-widest text-muted-foreground/60">
                  {section.num}
                </span>
                <h2 className="font-serif text-2xl tracking-tight text-foreground">
                  {section.title}
                </h2>
              </div>
              <div className="mt-4 space-y-4 pl-9">
                {section.body.map((para, i) => (
                  <p key={i} className="text-sm leading-7 text-muted-foreground">
                    {para}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-16 border-t border-border pt-10">
          <h2 className="font-serif text-xl tracking-tight text-foreground">
            Still have a question?
          </h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            Email us at{" "}
            <a href="mailto:support@district4.com" className="text-foreground underline underline-offset-4 hover:opacity-70">
              support@district4.com
            </a>{" "}
            or use our{" "}
            <a href="/contact" className="text-foreground underline underline-offset-4 hover:opacity-70">
              contact form
            </a>
            . We respond within 2 business days. You can also browse common questions in our{" "}
            <a href="/faq" className="text-foreground underline underline-offset-4 hover:opacity-70">
              FAQ
            </a>.
          </p>
        </div>

      </main>
      <Footer />
    </div>
  )
}
