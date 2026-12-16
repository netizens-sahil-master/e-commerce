import type { Metadata } from "next";
import { CheckoutPage } from "@/features/checkout/ui/CheckoutPage";

export const metadata: Metadata = {
  title: "Checkout Page",
  description: "Frontend checkout and order summary.",
};

export default function CheckoutRoute() {
  return <CheckoutPage />;
}

