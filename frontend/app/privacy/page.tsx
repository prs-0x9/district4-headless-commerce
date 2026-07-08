import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"

const LAST_UPDATED = "July 7, 2026"

const SECTIONS = [
  {
    num: "01",
    title: "Information We Collect",
    body: [
      "When you place an order on District4, we collect the information necessary to fulfill that order and keep you informed about it. This includes your full name, email address, shipping address, and phone number provided at checkout. We do not store your payment card details — payment processing is handled entirely by our payment processor (Stripe), which is PCI-DSS certified.",
      "If you create an account, we store your name, email address, and a hashed record of your session token. We do not store plaintext passwords. If you subscribe to our newsletter, we retain only your email address for that purpose.",
      "We may also collect standard web analytics data — your browser type, device category, and approximate geographic region based on your IP address. This data is collected in aggregate and is not tied to your personal identity.",
    ],
  },
  {
    num: "02",
    title: "How We Use Your Data",
    body: [
      "Order data (name, email, shipping address) is used exclusively to fulfill your purchase. When you place an order, the relevant shipping details are forwarded to Printify, our print-on-demand production partner, to manufacture and ship your item directly to you. No payment information is passed to Printify.",
      "Your email address is used to send you an order confirmation and, where applicable, a shipping notification with your tracking number. We do not send unsolicited marketing emails unless you have explicitly opted in via our newsletter signup.",
      "Analytics data is used to understand which drops and collections are resonating with our community, to improve site performance, and to plan future seasonal releases. This data is never sold to third parties.",
    ],
  },
  {
    num: "03",
    title: "Cookie Tracking",
    body: [
      "District4 uses cookies and browser storage to deliver a functional shopping experience. Essential cookies include your shopping cart state (stored in localStorage under the key `d4-cart`) and your authentication session (stored under `d4-session`). These are strictly necessary — the site cannot function correctly without them.",
      "We do not currently deploy third-party tracking or advertising cookies. If this changes, this policy will be updated and a consent prompt will be displayed before any non-essential cookies are set.",
      "You may clear cookies and localStorage at any time through your browser settings. Doing so will reset your cart and sign you out of any active session.",
    ],
  },
  {
    num: "04",
    title: "Data Sharing",
    body: [
      "We share your order data with the following third parties solely for the purpose of delivering your purchase:",
      "• Printify — receives your name, shipping address, and order line-items to manufacture and ship your product. Printify's privacy policy governs their handling of this data.",
      "• Stripe — processes your payment. Stripe receives your card details directly via their secure checkout flow. District4 never sees or stores your full card number.",
      "We do not sell, trade, or rent your personal information to any other party for marketing or commercial purposes.",
    ],
  },
  {
    num: "05",
    title: "Data Retention",
    body: [
      "Order records (name, email, shipping address, items, total) are retained for a minimum of seven years to comply with applicable tax and financial record-keeping regulations. You may request a copy of your data or ask us to delete your account information at any time — see the Contact section below.",
      "Newsletter subscription records are retained until you unsubscribe. Session tokens are session-scoped and automatically expire.",
    ],
  },
  {
    num: "06",
    title: "Your Rights",
    body: [
      "Depending on your jurisdiction, you may have the right to access the personal data we hold about you, correct inaccurate data, request deletion of your data, object to certain processing activities, and receive a portable copy of your data.",
      "To exercise any of these rights, email us at privacy@district4.com. We will respond within 30 days. Note that some data cannot be deleted where retention is required by law (e.g., tax records).",
    ],
  },
  {
    num: "07",
    title: "Changes to This Policy",
    body: [
      "We may update this Privacy Policy from time to time as our product evolves. Material changes will be communicated via a notice on our site and, where appropriate, by email to registered account holders. The 'Last Updated' date at the top of this page always reflects the most recent revision.",
    ],
  },
]

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-16 md:py-24">

        <header className="mb-14 border-b border-border pb-10">
          <p className="text-xs font-medium tracking-widest uppercase text-muted-foreground">
            Legal
          </p>
          <h1 className="mt-3 font-serif text-4xl tracking-tight text-foreground md:text-5xl">
            Privacy Policy
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            District4 is a print-on-demand seasonal drop store. We collect only what we need
            to fulfill your order and keep you informed. This policy explains exactly what that is.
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
          <h2 className="font-serif text-xl tracking-tight text-foreground">Contact</h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            Questions about this policy or your data? Reach us at{" "}
            <a href="mailto:privacy@district4.com" className="text-foreground underline underline-offset-4 hover:opacity-70">
              privacy@district4.com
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
