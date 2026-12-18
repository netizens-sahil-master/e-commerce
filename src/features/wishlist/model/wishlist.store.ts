"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface WishlistState {
  productIds: string[];
  toggleItem: (productId: string) => boolean;
  removeItem: (productId: string) => void;
  clear: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      productIds: [],

      toggleItem: (productId) => {
        const exists = get().productIds.includes(productId);
        if (exists) {
          set((state) => ({
            productIds: state.productIds.filter((id) => id !== productId),
          }));
          return false;
        }
        set((state) => ({
          productIds: [...state.productIds, productId],
        }));
        return true;
      },

      removeItem: (productId) => {
        set((state) => ({
          productIds: state.productIds.filter((id) => id !== productId),
        }));
      },

      clear: () => set({ productIds: [] }),
    }),
    {
      name: "omni-wishlist",
      partialize: (state) => ({ productIds: state.productIds }),
    },
  ),
);

