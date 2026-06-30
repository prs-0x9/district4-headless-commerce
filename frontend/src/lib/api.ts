export interface Variant {
  id: string;
  productId: string;
  size: string | null;
  color: string | null;
  sku: string | null;
  /** false = out of stock at print provider; absent/true = purchasable */
  available: boolean;
}

export interface Product {
  id: string;
  title: string;
  description: string | null;
  /** Price in cents. Divide by 100 for display. */
  price: number;
  imageUrl: string | null;
  variants: Variant[];
}

export interface ProductsResponse {
  products: Product[];
  total: number;
}

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

export async function getProducts(): Promise<ProductsResponse> {
  try {
    const res = await fetch(`${API_BASE}/api/products`, {
      next: { revalidate: 60 },
    });

    if (!res.ok) {
      console.error(
        `[api] GET /api/products → ${res.status} ${res.statusText}`
      );
      return { products: [], total: 0 };
    }

    return res.json() as Promise<ProductsResponse>;
  } catch (err) {
    console.error("[api] Backend unreachable:", err);
    return { products: [], total: 0 };
  }
}

export function formatPrice(cents: number): string {
  const dollars = Math.floor(cents / 100);
  return `$${dollars.toLocaleString("en-US")}`;
}
