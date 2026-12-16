import { getCartSubtotalMinor } from "@/features/cart/model/cart.selectors";
import type { HydratedCartLine } from "@/features/cart/model/cart.types";
import { DELIVERY_FEES_MINOR } from "@/features/checkout/model/checkout.schema";
import { formatMoney } from "@/shared/lib/formatters";
import { AppImage, MediaFrame } from "@/shared/ui";
import { getPrimaryImage } from "@/entities/product/model/product.utils";

export interface OrderSummaryProps {
  lines: HydratedCartLine[];
  deliveryMethod: "standard" | "express";
}

/**
 * Live order summary calculating subtotal, shipping, and total in minor units.
 */
export function OrderSummary({ lines, deliveryMethod }: OrderSummaryProps) {
  const subtotalMinor = getCartSubtotalMinor(lines);
  const shippingMinor = DELIVERY_FEES_MINOR[deliveryMethod];
  const totalMinor = subtotalMinor + shippingMinor;
  const currency = lines[0]?.unitPrice.currency;

  return (
    <aside className="rounded-md border border-border bg-surface-elevated p-6">
      <h2 className="font-serif text-xl font-medium text-fg">Order Summary</h2>

      <ul className="mt-5 divide-y divide-border">
        {lines.map((line) => {
          const thumb = getPrimaryImage(line.product);
          return (
            <li
              key={`${line.product.id}-${line.variant.id}`}
              className="flex items-center gap-3 py-3"
            >
              <div className="w-12 shrink-0 overflow-hidden rounded-sm">
                <MediaFrame ratio="4/5">
                  {thumb && (
                    <AppImage
                      src={thumb.src}
                      alt={thumb.alt}
                      fill
                      sizes="48px"
                    />
                  )}
                </MediaFrame>
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-fg">
                  {line.product.name}
                </p>
                <p className="text-xs text-fg-muted">
                  {line.variantLabel} × {line.quantity}
                </p>
              </div>
              <span className="text-sm font-medium text-fg">
                {formatMoney(line.lineTotalMinor, {
                  currency: line.unitPrice.currency,
                })}
              </span>
            </li>
          );
        })}
      </ul>

      <dl className="mt-5 space-y-2.5 border-t border-border pt-4 text-sm">
        <div className="flex justify-between text-fg-muted">
          <dt>Subtotal</dt>
          <dd>{formatMoney(subtotalMinor, { currency })}</dd>
        </div>
        <div className="flex justify-between text-fg-muted">
          <dt>
            Shipping ({deliveryMethod === "express" ? "Express" : "Standard"})
          </dt>
          <dd>
            {shippingMinor === 0
              ? "Free"
              : formatMoney(shippingMinor, { currency })}
          </dd>
        </div>
        <div className="flex justify-between border-t border-border pt-3 font-medium text-fg">
          <dt>Total</dt>
          <dd className="font-serif text-xl">
            {formatMoney(totalMinor, { currency })}
          </dd>
        </div>
      </dl>
    </aside>
  );
}

