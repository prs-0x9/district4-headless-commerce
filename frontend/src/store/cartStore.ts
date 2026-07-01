import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
  title: string;
  price: number; // cents
  imageUrl: string | null;
  size: string | null;
  color: string | null;
  available: boolean; // snapshot at add-to-cart time; checkout API is the authoritative guard
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  addItem: (item: Omit<CartItem, "quantity"> & { quantity?: number }) => void;
  removeItem: (productId: string, variantId: string) => void;
  updateQuantity: (productId: string, variantId: string, delta: number) => void;
  setQuantity: (productId: string, variantId: string, newQty: number) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      isOpen: false,

      addItem: (incoming) =>
        set((state) => {
          const idx = state.items.findIndex(
            (i) =>
              i.productId === incoming.productId &&
              i.variantId === incoming.variantId
          );
          if (idx >= 0) {
            const updated = [...state.items];
            updated[idx] = {
              ...updated[idx],
              quantity: updated[idx].quantity + (incoming.quantity ?? 1),
            };
            return { items: updated, isOpen: true };
          }
          return {
            items: [
              ...state.items,
              { ...incoming, quantity: incoming.quantity ?? 1 },
            ],
            isOpen: true,
          };
        }),

      removeItem: (productId, variantId) =>
        set((state) => ({
          items: state.items.filter(
            (i) => !(i.productId === productId && i.variantId === variantId)
          ),
        })),

      updateQuantity: (productId, variantId, delta) =>
        set((state) => ({
          items: state.items
            .map((i) =>
              i.productId === productId && i.variantId === variantId
                ? { ...i, quantity: Math.max(0, i.quantity + delta) }
                : i
            )
            .filter((i) => i.quantity > 0),
        })),

      setQuantity: (productId, variantId, newQty) =>
        set((state) => ({
          items:
            newQty <= 0
              ? state.items.filter(
                  (i) =>
                    !(i.productId === productId && i.variantId === variantId)
                )
              : state.items.map((i) =>
                  i.productId === productId && i.variantId === variantId
                    ? { ...i, quantity: Math.max(1, Math.min(99, newQty)) }
                    : i
                ),
        })),

      clearCart: () => set({ items: [] }),
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
    }),
    {
      name: "d4-cart",
      // Don't persist drawer state — isOpen always resets on page load
      partialize: (state) => ({ items: state.items }),
    }
  )
);
