"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartLineItem } from "./cart.types";
import { sanitizeInternalHref } from "./cart.utils";

export interface CartState {
  items: CartLineItem[];
  addItem: (
    productId: string,
    variantId: string,
    quantity?: number,
    sourceHref?: string,
  ) => void;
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

      addItem: (productId, variantId, quantity = 1, sourceHref) => {
        if (!Number.isFinite(quantity)) return;
        const safeQty = Math.max(1, Math.floor(quantity));
        const safeHref = sanitizeInternalHref(sourceHref);
        set((state) => {
          const existingIndex = state.items.findIndex(
            (item) =>
              item.productId === productId && item.variantId === variantId,
          );

          if (existingIndex === -1) {
            return {
              items: [
                ...state.items,
                {
                  productId,
                  variantId,
                  quantity: safeQty,
                  ...(safeHref ? { sourceHref: safeHref } : {}),
                },
              ],
            };
          }

          const updated = state.items.map((item, idx) =>
            idx === existingIndex
              ? {
                  ...item,
                  quantity: item.quantity + safeQty,
                  ...(safeHref ? { sourceHref: safeHref } : {}),
                }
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
