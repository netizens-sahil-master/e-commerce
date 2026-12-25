"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

const WISHLIST_STORAGE_KEY = "flexible-storefront-wishlist";
const LEGACY_WISHLIST_STORAGE_KEY = "omni-wishlist";

function readLegacyWishlistIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LEGACY_WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "state" in parsed &&
      typeof parsed.state === "object" &&
      parsed.state !== null &&
      "productIds" in parsed.state &&
      Array.isArray(parsed.state.productIds)
    ) {
      return parsed.state.productIds.filter(
        (id): id is string => typeof id === "string",
      );
    }
    return [];
  } catch (error) {
    if (error instanceof SyntaxError || error instanceof DOMException) {
      return [];
    }
    throw error;
  }
}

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
      name: WISHLIST_STORAGE_KEY,
      partialize: (state) => ({ productIds: state.productIds }),
      onRehydrateStorage: () => (state) => {
        if (!state || state.productIds.length > 0) return;
        const legacyIds = readLegacyWishlistIds();
        if (legacyIds.length > 0) {
          useWishlistStore.setState({ productIds: legacyIds });
          try {
            window.localStorage.removeItem(LEGACY_WISHLIST_STORAGE_KEY);
          } catch (error) {
            if (!(error instanceof DOMException)) throw error;
          }
        }
      },
    },
  ),
);
