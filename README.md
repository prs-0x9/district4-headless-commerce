# District4: Headless Commerce

A full-stack storefront for seasonal, print-on-demand products. A Next.js frontend talks to a Spring Boot API, which integrates with Stripe for payments and Printify for fulfillment.

> **Status:** Portfolio project, not a live store. District4 now sells through Etsy, and this repo is the custom storefront that came first. I built it with a lot of help from AI tools (see [How it was built](#how-it-was-built)). The storefront checkout runs in demo mode and never charges a card.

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

You need Java 21, Maven and Node.js 22. No Stripe or Printify account is needed to browse the seeded catalog.

**1. Start the API** at http://localhost:8080

```bash
cd backend
cp src/main/resources/application.properties.example src/main/resources/application.properties
mvn spring-boot:run
```

**2. Start the storefront** at http://localhost:3000

```bash
cd frontend
npm ci
npm run dev
```

To use another API address, copy `frontend/.env.example` to `frontend/.env.local` and edit it. Backend settings, including Stripe and Printify keys, are listed in `application.properties.example`.

## Tests

```bash
cd backend && mvn test
cd frontend && npm test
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

I didn't write all of this by hand. AI coding tools generated much of the code, and the first version of the UI came from [v0](https://v0.app). AI also helped with the later cleanup, tests and this README.

Product photos are from [Unsplash](https://unsplash.com).
