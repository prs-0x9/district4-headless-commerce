import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"

const LAST_UPDATED = "July 7, 2026"

const SECTIONS = [
  {
    num: "01",
    title: "What Are Cookies?",
    body: [
      "Cookies are small text files that a website stores in your browser or device storage when you visit. They allow the site to remember information about your visit — such as your preferred language, login state, or the contents of your shopping cart — so you don't have to re-enter it each time.",
      "In addition to traditional browser cookies, District4 uses the Web Storage API (localStorage) to persist certain data locally on your device. localStorage values are never transmitted to servers with each request — they remain on your device and are read only when the Site explicitly retrieves them.",
    ],
  },
  {
    num: "02",
    title: "Essential Cookies and Local Storage",
    body: [
      "District4 uses only essential storage mechanisms — those strictly required for the site to function correctly. No tracking, advertising, or profiling cookies are set.",
      "Shopping Cart — key: `d4-cart` (localStorage). Your cart items, quantities, prices, and product metadata are persisted in localStorage under this key. This allows your cart to survive page refreshes and navigation without requiring you to be signed in. Cart data never leaves your device unless you proceed through checkout.",
      "User Session — key: `d4-session` (localStorage). When you sign in to your District4 account, your session token — containing your account ID, email, first name, and last name — is stored in localStorage under this key. This keeps you signed in across page navigations. Clicking 'Sign Out' in the navbar dropdown removes this key immediately and resets your cart state.",
      "These two entries are the only data District4 stores locally on your device. No third-party scripts write to localStorage or set tracking cookies through our Site.",
    ],
  },
  {
    num: "03",
    title: "Session and Security Handling",
    body: [
      "Your session token (`d4-session`) is a JSON object containing only your public profile fields — no passwords, payment data, or sensitive personal information is stored in localStorage. Passwords are never stored in the browser under any circumstances.",
      "Because localStorage is accessible to any JavaScript running on the same origin, we follow strict Content Security Policy guidelines to prevent cross-site scripting. You should only log in to District4 through our official domain.",
      "Sessions do not have a server-enforced expiry in the current implementation. To end your session, use the Sign Out button in the navbar. Clearing your browser's localStorage or using private/incognito mode will also terminate any active session.",
    ],
  },
  {
    num: "04",
    title: "Third-Party Cookies",
    body: [
      "Stripe, our payment processor, may set cookies during the checkout flow to maintain your secure payment session and detect fraud. These cookies are governed by Stripe's Privacy Policy and are set only on Stripe-hosted domains. District4 does not control or have access to these cookies.",
      "We do not currently use Google Analytics, Meta Pixel, TikTok Pixel, or any other third-party analytics or advertising scripts. If this changes, this policy will be updated and a consent mechanism will be displayed before any non-essential cookies are loaded.",
    ],
  },
  {
    num: "05",
    title: "Managing Your Cookie Preferences",
    body: [
      "Because we use only essential cookies and localStorage, there is no opt-out mechanism for the cookies we set — disabling them would prevent the cart and sign-in functionality from working.",
      "You can manage or delete localStorage and cookies at any time through your browser settings:",
      "• Chrome / Edge: Settings → Privacy and security → Clear browsing data",
      "• Firefox: Preferences → Privacy & Security → Cookies and Site Data → Manage Data",
      "• Safari: Preferences → Privacy → Manage Website Data",
      "Clearing site data for district4.com will remove your cart and sign you out. It will not affect any other sites.",
    ],
  },
  {
    num: "06",
    title: "Changes to This Policy",
    body: [
      "If we introduce non-essential cookies in the future (e.g., analytics or advertising), we will update this Cookie Policy and add a cookie consent banner before deploying those cookies. The 'Last Updated' date at the top of this page reflects when this policy was most recently revised.",
    ],
  },
]

export default function CookiesPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-16 md:py-24">

        <header className="mb-14 border-b border-border pb-10">
          <p className="text-xs font-medium tracking-widest uppercase text-muted-foreground">
            Legal
          </p>
          <h1 className="mt-3 font-serif text-4xl tracking-tight text-foreground md:text-5xl">
            Cookie Policy
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            District4 uses only essential cookies and localStorage to keep your cart intact and
            your session active. No advertising or tracking cookies are set. This page explains
            exactly what we store and why.
          </p>
          <p className="mt-4 text-xs text-muted-foreground">
            Last updated: {LAST_UPDATED}
          </p>
        </header>

        {/* At-a-glance storage table */}
        <div className="mb-14 overflow-hidden border border-border">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-secondary/30">
              <tr>
                {["Storage Key", "Type", "Purpose", "Expires"].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-3 text-left text-[10px] font-medium tracking-widest uppercase text-muted-foreground"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              <tr>
                <td className="px-4 py-3 font-mono text-xs text-foreground">d4-cart</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">localStorage</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">Shopping cart state</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">On clear / checkout</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-mono text-xs text-foreground">d4-session</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">localStorage</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">User session token</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">On sign out / clear</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-mono text-xs text-foreground">stripe.*</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">3rd-party cookie</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">Payment session / fraud</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">Session</td>
              </tr>
            </tbody>
          </table>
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
          <h2 className="font-serif text-xl tracking-tight text-foreground">Questions?</h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            Reach us at{" "}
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
