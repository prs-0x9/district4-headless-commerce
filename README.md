> **Project: District 4 - Headless E-Commerce Build**
> **Objective:** Scaffold the foundational architecture for a headless e-commerce application targeting premium, minimalist streetwear.
> **Architecture:**
>  * **Frontend:** Next.js (App Router), React, Tailwind CSS. Must have a stark, brutalist, high-end minimalist aesthetic (think Rick Owens/Alexander McQueen vibes).
>  * **Backend:** Java Spring Boot. Will act as the API gateway between the frontend, Stripe (payments), and Printify (fulfillment).
>  * **Database:** PostgreSQL.
> **Immediate Tasks for this Session:**
>  1. **Frontend Scaffold:** Initialize the Next.js app in the /frontend directory. Create a basic landing page layout with a dark theme, a hero section for heavyweight apparel, and a placeholder product grid. Configure Tailwind for a stark, monochromatic palette.
>  2. **Backend Scaffold:** Initialize the Spring Boot project in the /backend directory. Set up the application properties for PostgreSQL. Create a basic REST controller (/api/products) that returns dummy JSON data representing heavyweight drop-shoulder t-shirts and hoodies.
>  3. **API Integration Prep:** Create a service class stub in Spring Boot named PrintifySyncService that will eventually handle calling the Printify API (GET /v1/shops/{shop_id}/products.json).
