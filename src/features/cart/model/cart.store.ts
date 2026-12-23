"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartLineItem } from "./cart.types";

export interface CartState {
  items: CartLineItem[];
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  addItem: (productId: string, variantId: string, quantity?: number) => void;
  updateQuantity: (
    productId: string,
    variantId: string,
    quantity: number,
  ) => void;
  removeItem: (productId: string, variantId: string) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      isDrawerOpen: false,
      openDrawer: () => set({ isDrawerOpen: true }),
      closeDrawer: () => set({ isDrawerOpen: false }),
      toggleDrawer: () =>
        set((state) => ({ isDrawerOpen: !state.isDrawerOpen })),

      addItem: (productId, variantId, quantity = 1) => {
        if (!Number.isFinite(quantity)) return;
        const safeQty = Math.max(1, Math.floor(quantity));
        set((state) => {
          const existingIndex = state.items.findIndex(
            (item) =>
              item.productId === productId && item.variantId === variantId,
          );

          if (existingIndex === -1) {
            return {
              items: [
                ...state.items,
                { productId, variantId, quantity: safeQty },
              ],
            };
          }

          const updated = state.items.map((item, idx) =>
            idx === existingIndex
              ? { ...item, quantity: item.quantity + safeQty }
              : item,
          );
          return { items: updated };
        });
      },

      updateQuantity: (productId, variantId, quantity) => {
        if (!Number.isFinite(quantity)) return;
        const safeQty = Math.floor(quantity);
        if (safeQty <= 0) {
          set((state) => ({
            items: state.items.filter(
              (item) =>
                !(
                  item.productId === productId &&
                  item.variantId === variantId
                ),
            ),
          }));
          return;
        }

        set((state) => ({
          items: state.items.map((item) =>
            item.productId === productId && item.variantId === variantId
              ? { ...item, quantity: safeQty }
              : item,
          ),
        }));
      },

      removeItem: (productId, variantId) =>
        set((state) => ({
          items: state.items.filter(
            (item) =>
              !(item.productId === productId && item.variantId === variantId),
          ),
        })),

      clearCart: () => set({ items: [] }),
    }),
    {
      name: "flexible-storefront-cart",
      partialize: (state) => ({ items: state.items }),
    },
  ),
);
