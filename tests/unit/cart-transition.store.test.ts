import { beforeEach, describe, expect, it } from "vitest";
import { useCartTransitionStore } from "@/features/cart/model/cart-transition.store";

describe("useCartTransitionStore", () => {
  beforeEach(() => {
    useCartTransitionStore.setState({
      phase: "idle",
      journeyId: 0,
      originRect: null,
      dockRect: null,
    });
  });

  it("transitions through entering -> navigating -> docking -> unpacking -> idle", () => {
    const store = useCartTransitionStore.getState();

    store.startJourney({ left: 100, top: 20, width: 80, height: 32 });
    expect(useCartTransitionStore.getState().phase).toBe("entering");
    expect(useCartTransitionStore.getState().journeyId).toBe(1);
    expect(useCartTransitionStore.getState().originRect).toEqual({
      left: 100,
      top: 20,
      width: 80,
      height: 32,
    });

    store.setPhase("navigating");
    expect(useCartTransitionStore.getState().phase).toBe("navigating");

    store.registerDockRect({ left: 400, top: 120, width: 210, height: 180 });
    store.setPhase("docking");
    expect(useCartTransitionStore.getState().dockRect).toEqual({
      left: 400,
      top: 120,
      width: 210,
      height: 180,
    });

    store.setPhase("unpacking");
    expect(useCartTransitionStore.getState().phase).toBe("unpacking");

    store.clearJourney();
    expect(useCartTransitionStore.getState().phase).toBe("idle");
    expect(useCartTransitionStore.getState().originRect).toBeNull();
    expect(useCartTransitionStore.getState().dockRect).toBeNull();
  });
});
