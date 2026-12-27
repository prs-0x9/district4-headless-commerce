# District4: Headless Commerce

A full-stack storefront for seasonal, print-on-demand products. A Next.js frontend talks to a Spring Boot API, which integrates with Stripe for payments and Printify for fulfillment.

> **Status:** Portfolio project, not a live store. District4 now sells through Etsy, and this repo is the custom storefront that came first. AI tools wrote most of the code, and [How it was built](#how-it-was-built) covers who did what. The storefront checkout runs in demo mode and never charges a card.

![District4 home page with the headline High-Velocity Drops](docs/home.jpg)

![Back to School product grid](docs/products.jpg)

## Features

- **Seasonal collections:** products are grouped by drop, and inactive ones are hidden from collection pages
- **Cart and checkout:** persistent cart, field-level form validation, and order history for signed-in customers
- **Admin dashboard:** view orders and move them through pending, shipped and delivered
- **Stripe API:** Payment Intents, hosted Checkout Sessions, and a webhook that verifies Stripe's signature
- **Printify API:** paginated catalog sync every 6 hours, live stock checks, and order submission with retry and backoff
- **Accounts:** server-side sessions, customer and admin roles, CSRF protection, and salted PBKDF2 password hashing
- **Server-side pricing:** the API sets item prices, shipping and tax, so changing a price in the browser has no effect

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| Backend | Java 21, Spring Boot 3.2, Spring Security, Spring Data JPA, WebClient, Spring Retry |
| Database | H2 in memory for development, PostgreSQL for production |
| Integrations | Stripe, Printify |
| Tests | Vitest, JUnit 5, Mockito |

## Architecture

```mermaid
flowchart LR
    UI[Next.js storefront] -->|/api forwarded by Next.js| API[Spring Boot API]
    API --> DB[(PostgreSQL / H2)]
    API -->|Create payment| Stripe
    Stripe -->|Signed webhook| API
    API -->|Catalog sync, stock, orders| Printify
```

The storefront's demo checkout saves orders directly through `/api/orders`. The Stripe and Printify payment flow is implemented in the API but is not connected to the storefront UI.

## Run it locally

You need Java 21 and Node.js 22. No Stripe or Printify account is needed to browse the seeded catalog.

**1. Start the API** at http://localhost:8080

```bash
cd backend
cp src/main/resources/application.properties.example src/main/resources/application.properties
./mvnw spring-boot:run
```

On Windows, use `.\mvnw.cmd spring-boot:run`.

**2. Start the storefront** at http://localhost:3000

```bash
cd frontend
npm ci
npm run dev
```

**3. Create an admin (optional).** To open the dashboard at `/admin`, set these before starting the API, then sign in with them. There is no default admin.

```bash
export ADMIN_EMAIL=you@example.com
export ADMIN_PASSWORD='at least 12 characters'
```

To use another API address, copy `frontend/.env.example` to `frontend/.env.local` and edit it. Backend settings, including Stripe and Printify keys, are listed in `application.properties.example`.

## Tests

```bash
(cd backend && ./mvnw test)
(cd frontend && npm test)
```

## API overview

| Method | Endpoint | Purpose | Access |
| --- | --- | --- | --- |
| GET | `/api/products` | All products | Public |
| GET | `/api/products/collection?type=` | Active products in a collection | Public |
| POST | `/api/auth/register`, `/api/auth/login` | Create an account, sign in | Public |
| GET | `/api/auth/me` | Who is signed in | Public |
| POST | `/api/auth/logout` | Sign out | Public |
| POST | `/api/orders` | Place a demo order | Signed in |
| GET | `/api/orders/mine` | Your own orders | Signed in |
| POST | `/api/checkout`, `/api/checkout/session` | Create a Stripe payment | Signed in |
| GET | `/api/orders` | Every order | Admin |
| PATCH | `/api/orders/{id}/status` | Update fulfillment status | Admin |
| POST | `/api/products/sync` | Sync the catalog from Printify | Admin |
| POST | `/api/webhooks/stripe` | Receive Stripe events | Stripe signature |

Requests that change data also need the CSRF token, except the Stripe webhook. Any endpoint not listed is denied.

## Known limitations

These would need to be fixed before running it as a real store:

- Login attempts aren't rate limited, and email addresses aren't verified.
- Sessions are kept in memory, so restarting the API signs everyone out.
- The Stripe endpoints charge the product's base price for every variant, and don't add shipping or tax.
- The demo catalog is reseeded on every startup, which replaces any products synced from Printify.

## How it was built

The idea came from my job as a seasonal team associate at Walmart, where one department gets reset for every holiday. I wanted an online store that worked the same way. It started as a streetwear shop, but I dropped that because Printify's print areas were too limiting and I didn't think the audience was right. The collections in this repo come from that change.

AI wrote most of the code:

- **Gemini** helped me plan. It suggested the stack and drafted most of the coding prompts.
- **Claude Code** wrote most of the backend and frontend from those prompts, and later helped with cleanup, tests and this README.
- **[v0](https://v0.app)** generated the storefront design, after several earlier versions didn't look right.

My part was deciding what to build and changing direction when it wasn't working. I also set up the Stripe and Printify accounts, ran and tested the app locally, tracked down errors with the AI tools, moved the v0 design into the project, and worked on the Vercel and Railway deployments.

Product photos are from [Unsplash](https://unsplash.com).
