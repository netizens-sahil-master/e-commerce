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
  setVariantQuantity: (
    productId: string,
    variantId: string,
    quantity: number,
  ) => void;
  setProductTotalQuantity: (
    productId: string,
    fallbackVariantId: string,
    targetTotal: number,
  ) => void;
  removeItem: (productId: string, variantId: string) => void;
  removeProduct: (productId: string) => void;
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

      setVariantQuantity: (productId, variantId, quantity) => {
        if (!Number.isFinite(quantity)) return;
        const safeQty = Math.floor(quantity);
        set((state) => {
          const existingIndex = state.items.findIndex(
            (item) =>
              item.productId === productId && item.variantId === variantId,
          );

          if (safeQty <= 0) {
            if (existingIndex === -1) return state;
            return {
              items: state.items.filter(
                (item) =>
                  !(
                    item.productId === productId &&
                    item.variantId === variantId
                  ),
              ),
            };
          }

          if (existingIndex === -1) {
            return {
              items: [
                ...state.items,
                { productId, variantId, quantity: safeQty },
              ],
            };
          }

          return {
            items: state.items.map((item, idx) =>
              idx === existingIndex ? { ...item, quantity: safeQty } : item,
            ),
          };
        });
      },

      setProductTotalQuantity: (productId, fallbackVariantId, targetTotal) => {
        if (!Number.isFinite(targetTotal)) return;
        const safeTarget = Math.floor(targetTotal);
        if (safeTarget <= 0) {
          set((state) => ({
            items: state.items.filter((item) => item.productId !== productId),
          }));
          return;
        }

        set((state) => {
          const matchingIndices: number[] = [];
          let currentTotal = 0;

          state.items.forEach((item, idx) => {
            if (item.productId === productId) {
              matchingIndices.push(idx);
              currentTotal += item.quantity;
            }
          });

          if (matchingIndices.length === 0) {
            return {
              items: [
                ...state.items,
                {
                  productId,
                  variantId: fallbackVariantId,
                  quantity: safeTarget,
                },
              ],
            };
          }

          if (safeTarget === currentTotal) return state;

          if (safeTarget > currentTotal) {
            const delta = safeTarget - currentTotal;
            const targetIdx = matchingIndices[0];
            return {
              items: state.items.map((item, idx) =>
                idx === targetIdx
                  ? { ...item, quantity: item.quantity + delta }
                  : item,
              ),
            };
          }

          // Reduce from the end so primary allocation stays intact when trimming total
          let remainingToRemove = currentTotal - safeTarget;
          const nextItems = [...state.items];
          for (let i = matchingIndices.length - 1; i >= 0; i--) {
            if (remainingToRemove <= 0) break;
            const idx = matchingIndices[i];
            const line = nextItems[idx];
            if (line.quantity <= remainingToRemove) {
              remainingToRemove -= line.quantity;
              nextItems[idx] = { ...line, quantity: 0 };
            } else {
              nextItems[idx] = {
                ...line,
                quantity: line.quantity - remainingToRemove,
              };
              remainingToRemove = 0;
            }
          }

          return {
            items: nextItems.filter((item) => item.quantity > 0),
          };
        });
      },

      removeItem: (productId, variantId) =>
        set((state) => ({
          items: state.items.filter(
            (item) =>
              !(item.productId === productId && item.variantId === variantId),
          ),
        })),

      removeProduct: (productId) =>
        set((state) => ({
          items: state.items.filter((item) => item.productId !== productId),
        })),

      clearCart: () => set({ items: [] }),
    }),
    {
      name: "flexible-storefront-cart",
      partialize: (state) => ({ items: state.items }),
    },
  ),
);
