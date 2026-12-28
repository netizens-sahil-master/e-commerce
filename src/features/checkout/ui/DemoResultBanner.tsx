import { CheckCircle2 } from "lucide-react";
import type { CheckoutFormValues } from "@/features/checkout/model/checkout.schema";
import { ROUTES } from "@/shared/config/routes";
import { AppLink, Badge, Button } from "@/shared/ui";

export interface DemoResultBannerProps {
  submission: CheckoutFormValues;
}

/**
 * Calm demo checkout confirmation clearly stating no real payment or order occurred.
 */
export function DemoResultBanner({ submission }: DemoResultBannerProps) {
  return (
    <div
      role="status"
      className="mx-auto max-w-xl rounded-md border border-success/30 bg-surface-elevated p-8 text-center"
    >
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-pill bg-success/15 text-success">
        <CheckCircle2 className="h-6 w-6" />
      </div>

      <div className="mt-4 flex justify-center">
        <Badge variant="neutral">Frontend Demo Only</Badge>
      </div>

      <h1 className="mt-4 font-serif text-3xl font-medium tracking-tight text-fg">
        Demo checkout complete
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-fg-muted">
        This storefront runs locally without a payment gateway or backend. No
        real order was placed and no payment was charged.
      </p>

      <div className="mt-6 rounded-sm border border-border bg-surface/50 p-4 text-left text-xs text-fg-muted">
        <p>
          <span className="font-medium text-fg">Recipient:</span>{" "}
          {submission.fullName} ({submission.email})
        </p>
        <p className="mt-1">
          <span className="font-medium text-fg">Destination:</span>{" "}
          {submission.addressLine1}, {submission.city} {submission.postalCode},{" "}
          {submission.country}
        </p>
        <p className="mt-1">
          <span className="font-medium text-fg">Delivery:</span>{" "}
          {submission.deliveryMethod === "express"
            ? "Express Courier"
            : "Standard Shipping"}
        </p>
      </div>

      <div className="mt-7 flex justify-center">
        <AppLink href={ROUTES.home}>
          <Button variant="primary">Continue Shopping</Button>
        </AppLink>
      </div>
    </div>
  );
}

