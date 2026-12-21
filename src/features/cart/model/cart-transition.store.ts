"use client";

import { create } from "zustand";

export type BagJourneyPhase =
  | "idle"
  | "entering"
  | "navigating"
  | "docking"
  | "unpacking";

export interface RectSnapshot {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface CartTransitionState {
  phase: BagJourneyPhase;
  journeyId: number;
  originRect: RectSnapshot | null;
  dockRect: RectSnapshot | null;
  startJourney: (originRect?: RectSnapshot | null) => void;
  setPhase: (phase: BagJourneyPhase) => void;
  registerDockRect: (rect: RectSnapshot) => void;
  clearJourney: () => void;
}

/**
 * Ephemeral (non-persisted) state machine coordinating the Bag -> /cart spatial transition.
 */
export const useCartTransitionStore = create<CartTransitionState>((set) => ({
  phase: "idle",
  journeyId: 0,
  originRect: null,
  dockRect: null,

  startJourney: (originRect = null) =>
    set((state) => ({
      phase: "entering",
      journeyId: state.journeyId + 1,
      originRect,
      dockRect: null,
    })),

  setPhase: (phase) => set({ phase }),

  registerDockRect: (dockRect) => set({ dockRect }),

  clearJourney: () =>
    set({
      phase: "idle",
      originRect: null,
      dockRect: null,
    }),
}));
