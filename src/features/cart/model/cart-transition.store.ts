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
  fromPathname: string | null;
  originRect: RectSnapshot | null;
  dockRect: RectSnapshot | null;
  startJourney: (
    originRect?: RectSnapshot | null,
    fromPathname?: string | null,
  ) => void;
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
  fromPathname: null,
  originRect: null,
  dockRect: null,

  startJourney: (originRect = null, fromPathname = null) =>
    set((state) => ({
      phase: "entering",
      journeyId: state.journeyId + 1,
      fromPathname,
      originRect,
      dockRect: null,
    })),

  setPhase: (phase) => set({ phase }),

  registerDockRect: (dockRect) => set({ dockRect }),

  clearJourney: () =>
    set({
      phase: "idle",
      fromPathname: null,
      originRect: null,
      dockRect: null,
    }),
}));
