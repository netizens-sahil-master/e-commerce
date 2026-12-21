import type { Metadata } from "next";
import { CartPageView } from "@/features/cart/ui/CartPageView";

export const metadata: Metadata = {
  title: "Shopping Bag",
  description: "Review the pieces in your shopping bag before checkout.",
};

export default function CartRoute() {
  return <CartPageView />;
}
