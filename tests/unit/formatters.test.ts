import { describe, expect, it } from "vitest";
import { formatMoney } from "@/shared/lib/formatters";
import { cn } from "@/shared/lib/utils";

describe("formatMoney", () => {
  it("formats whole minor units in default INR currency", () => {
    expect(formatMoney(149900)).toBe("₹1,499");
  });

  it("formats fractional minor units with two decimals", () => {
    expect(formatMoney(149950)).toBe("₹1,499.50");
  });

  it("formats zero and custom currencies", () => {
    expect(formatMoney(0)).toBe("₹0");
    expect(formatMoney(2500, { currency: "USD", locale: "en-US" })).toBe("$25");
  });
});

describe("cn", () => {
  it("merges conflicting Tailwind classes cleanly", () => {
    expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4");
  });
});

