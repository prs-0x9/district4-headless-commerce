import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"

const LAST_UPDATED = "July 7, 2026"

const SECTIONS = [
  {
    num: "01",
    title: "Acceptance of Terms",
    body: [
      "By accessing or placing an order on District4 (the 'Site'), you agree to be bound by these Terms of Service and all applicable laws and regulations. If you do not agree with any of these terms, you may not use the Site.",
      "District4 operates as a print-on-demand seasonal drop retailer. Products are manufactured on demand by our production partner (Printify) and shipped directly to you. These terms govern your relationship with District4 specifically; Printify's separate terms govern the manufacturing relationship.",
    ],
  },
  {
    num: "02",
    title: "Seasonal Drop Collections",
    body: [
      "District4's catalog is organized around limited seasonal and trend-driven drops. Each drop is available for a defined window — when the collection ends, associated products are archived and may not return. We do not guarantee that any specific product, colorway, or size will remain available between the time you view it and the time you complete your order.",
      "Drop windows are set at our discretion and may close early if production capacity is reached. Joining our newsletter is the most reliable way to receive advance notice of new drop launch dates and end dates.",
      "Pricing within a drop is fixed for the duration of that drop. Prices may differ between seasonal releases to reflect production costs, materials, or carrier rate changes.",
    ],
  },
  {
    num: "03",
    title: "Order Cancellation Policy",
    body: [
      "Once your order is submitted and payment is confirmed, it is routed automatically to Printify's production queue. Because manufacturing begins promptly — often within hours of order receipt — we are unable to cancel or modify orders after they have been placed.",
      "If you entered incorrect shipping details, contact us immediately at support@district4.com. We will make every effort to intercept the order before production begins, but we cannot guarantee that modification is possible. Orders already in production or shipped cannot be redirected.",
      "In the rare event that we are unable to fulfill your order (e.g., a variant becomes unavailable after your purchase), we will notify you promptly and issue a full refund to your original payment method within 5–10 business days.",
    ],
  },
  {
    num: "04",
    title: "Pricing and Payment",
    body: [
      "All prices are displayed in US dollars and are inclusive of product cost. Shipping fees, where applicable, are calculated at checkout based on your delivery address and the shipping method selected. Tax obligations vary by jurisdiction and are the buyer's responsibility where not collected at point of sale.",
      "We reserve the right to adjust pricing between drop collections without notice. Price adjustments do not apply retroactively to confirmed orders. If a product is listed at an incorrect price due to a typographical error, we reserve the right to cancel the order and issue a full refund, notifying you promptly.",
      "We do not offer price matching between District4 drops or against third-party resellers.",
    ],
  },
  {
    num: "05",
    title: "Returns and Refunds",
    body: [
      "Because each item is manufactured specifically for your order, all sales are final. We do not accept returns or exchanges for size, color preference, or change-of-mind reasons.",
      "If your item arrives defective (e.g., significant print misalignment, color error compared to the product listing, or manufacturing damage) or is damaged in transit, we will replace it at no charge or issue a full refund. To initiate a defect or damage claim, contact us at support@district4.com within 14 days of delivery with your order number and clear photographs of the issue.",
      "Carrier delays do not qualify as defects. Once an order is in transit, delivery timelines are governed by the carrier and may be affected by factors outside our control.",
    ],
  },
  {
    num: "06",
    title: "Intellectual Property",
    body: [
      "All content on this Site — including product designs, graphics, copy, and branding — is the property of District4 or its licensed contributors and is protected by applicable copyright and trademark law. You may not reproduce, redistribute, or create derivative works from any content on this Site without explicit written permission.",
      "If you believe any content on this Site infringes your intellectual property rights, contact us at legal@district4.com with a detailed description of the alleged infringement.",
    ],
  },
  {
    num: "07",
    title: "Limitation of Liability",
    body: [
      "District4 is not liable for delays caused by Printify's production process, carrier handling, weather events, customs clearance, or any other factor outside our direct control. Estimated production and transit timelines are provided in good faith but are not contractual guarantees.",
      "To the maximum extent permitted by applicable law, District4's total liability for any claim arising from your use of the Site or your purchase shall not exceed the amount you paid for the specific order giving rise to the claim.",
      "We are not responsible for indirect, incidental, special, or consequential damages including, but not limited to, loss of profits, loss of data, or loss of goodwill arising out of or in connection with your use of the Site.",
    ],
  },
  {
    num: "08",
    title: "Governing Law",
    body: [
      "These Terms of Service are governed by and construed in accordance with the laws of the United States. Any disputes arising under these terms shall be resolved in the courts of competent jurisdiction in the state in which District4 is registered, and you consent to personal jurisdiction in such courts.",
      "We reserve the right to update these Terms at any time. Continued use of the Site after an update constitutes acceptance of the revised Terms. Material changes will be announced via a notice on the Site.",
    ],
  },
]

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-16 md:py-24">

        <header className="mb-14 border-b border-border pb-10">
          <p className="text-xs font-medium tracking-widest uppercase text-muted-foreground">
            Legal
          </p>
          <h1 className="mt-3 font-serif text-4xl tracking-tight text-foreground md:text-5xl">
            Terms of Service
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            These terms govern your use of District4 and your purchases from our seasonal drop
            collections. Please read them carefully before placing an order.
          </p>
          <p className="mt-4 text-xs text-muted-foreground">
            Last updated: {LAST_UPDATED}
          </p>
        </header>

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
          <h2 className="font-serif text-xl tracking-tight text-foreground">Questions?</h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            Contact us at{" "}
            <a href="mailto:legal@district4.com" className="text-foreground underline underline-offset-4 hover:opacity-70">
              legal@district4.com
            </a>{" "}
            or through our{" "}
            <a href="/contact" className="text-foreground underline underline-offset-4 hover:opacity-70">
              contact form
            </a>.
          </p>
        </div>

      </main>
      <Footer />
    </div>
  )
}
