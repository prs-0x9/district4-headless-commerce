# District4: Headless Commerce

A full-stack storefront for seasonal, print-on-demand products. A Next.js frontend talks to a Spring Boot API, which integrates with Stripe for payments and Printify for fulfillment.

> **Status:** Portfolio project, not a live store. District4 now sells through Etsy, and this repo is the custom storefront that came first. AI tools wrote most of the code, and [How it was built](#how-it-was-built) covers who did what. The storefront checkout runs in demo mode and never charges a card.

## Features

- **Seasonal collections:** products are grouped by drop, and inactive ones are hidden from collection pages
- **Cart and checkout:** persistent cart, field-level form validation, and order history lookup
- **Order dashboard:** view orders and move them through pending, shipped and delivered
- **Stripe API:** Payment Intents, hosted Checkout Sessions, and a webhook that verifies Stripe's signature
- **Printify API:** paginated catalog sync every 6 hours, live stock checks, and order submission with retry and backoff
- **Accounts:** registration and login with salted PBKDF2 password hashing

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| Backend | Java 21, Spring Boot 3.2, Spring Data JPA, WebClient, Spring Retry |
| Database | H2 in memory for development, PostgreSQL for production |
| Integrations | Stripe, Printify |
| Tests | Vitest, JUnit 5, Mockito |

## Architecture

```mermaid
flowchart LR
    UI[Next.js storefront] -->|REST| API[Spring Boot API]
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

To use another API address, copy `frontend/.env.example` to `frontend/.env.local` and edit it. Backend settings, including Stripe and Printify keys, are listed in `application.properties.example`.

## Tests

```bash
(cd backend && ./mvnw test)
(cd frontend && npm test)
```

## API overview

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/products` | All products |
| GET | `/api/products/collection?type=` | Active products in a collection |
| POST | `/api/products/sync` | Sync the catalog from Printify |
| POST | `/api/auth/register`, `/api/auth/login` | Accounts |
| POST | `/api/orders` | Place a demo order |
| GET | `/api/orders/search?email=` | Look up orders by email |
| PATCH | `/api/orders/{id}/status` | Update fulfillment status |
| POST | `/api/checkout`, `/api/checkout/session` | Create a Stripe payment |
| POST | `/api/webhooks/stripe` | Receive Stripe events |

## Known limitations

These would need to be fixed before running it as a real store:

- The API has no server-side sessions or roles, so the order, status and sync endpoints are open. The dashboard only checks for a login in the browser.
- `/api/orders` uses the item prices sent by the client. The Stripe endpoints look prices up in the database.
- The order total saved by the API leaves out the shipping and tax shown at checkout.
- The demo catalog is reseeded on every startup, which replaces any products synced from Printify.
- Allowed CORS origins are fixed to localhost.

## How it was built

The idea came from my job as a seasonal team associate at Walmart, where one department gets reset for every holiday. I wanted an online store that worked the same way. It started as a streetwear shop, but I dropped that because Printify's print areas were too limiting and I didn't think the audience was right. The collections in this repo come from that change.

AI wrote most of the code:

- **Gemini** helped me plan. It suggested the stack and drafted most of the coding prompts.
- **Claude Code** wrote most of the backend and frontend from those prompts, and later helped with cleanup, tests and this README.
- **[v0](https://v0.app)** generated the storefront design, after several earlier versions didn't look right.

My part was deciding what to build and changing direction when it wasn't working. I also set up the Stripe and Printify accounts, ran and tested the app locally, tracked down errors with the AI tools, moved the v0 design into the project, and worked on the Vercel and Railway deployments.

Product photos are from [Unsplash](https://unsplash.com).
