"use client";

import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { resolveCartLines } from "@/features/cart/model/cart.selectors";
import { useCartStore } from "@/features/cart/model/cart.store";
import {
  checkoutSchema,
  DELIVERY_FEES_MINOR,
  type CheckoutFormValues,
} from "@/features/checkout/model/checkout.schema";
import { ROUTES } from "@/shared/config/routes";
import { useHasHydrated } from "@/shared/hooks/useHasHydrated";
import { formatMoney } from "@/shared/lib/formatters";
import {
  AppLink,
  Button,
  Container,
  EmptyState,
  Input,
  LoadingState,
  Section,
} from "@/shared/ui";
import { DemoResultBanner } from "./DemoResultBanner";
import { OrderSummary } from "./OrderSummary";

/**
 * Calm, accessible demo checkout page using React Hook Form + Zod.
 */
export function CheckoutPage() {
  const hasHydrated = useHasHydrated();
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);
  const [submittedData, setSubmittedData] = useState<CheckoutFormValues | null>(
    null,
  );

  const lines = useMemo(
    () => (hasHydrated ? resolveCartLines(items) : []),
    [hasHydrated, items],
  );

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      email: "",
      fullName: "",
      phone: "",
      addressLine1: "",
      city: "",
      postalCode: "",
      country: "India",
      deliveryMethod: "standard",
    },
  });

  const deliveryMethod = useWatch({
    control,
    name: "deliveryMethod",
    defaultValue: "standard",
  });

  const onSubmit = (values: CheckoutFormValues) => {
    setSubmittedData(values);
    clearCart();
  };

  return (
    <main className="flex-1">
      <Section className="pt-8 sm:pt-12">
        <Container>
          {!hasHydrated ? (
            <LoadingState label="Loading checkout" />
          ) : submittedData ? (
            <DemoResultBanner submission={submittedData} />
          ) : lines.length === 0 ? (
            <EmptyState
              title="Your bag is empty"
              description="Add a product to your bag before proceeding to demo checkout."
              action={
                <AppLink href={ROUTES.home}>
                  <Button variant="primary">Explore Storefront</Button>
                </AppLink>
              }
            />
          ) : (
            <>
              <div className="mb-8">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-fg-muted">
                  Frontend Demo
                </p>
                <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight sm:text-4xl">
                  Checkout
                </h1>
              </div>

              <div className="grid gap-10 lg:grid-cols-12">
                <form
                  noValidate
                  onSubmit={handleSubmit(onSubmit)}
                  className="space-y-8 lg:col-span-7"
                >
                  <fieldset className="space-y-4">
                    <legend className="font-serif text-xl font-medium text-fg">
                      Contact
                    </legend>
                    <div>
                      <label
                        htmlFor="checkout-email"
                        className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-fg-muted"
                      >
                        Email
                      </label>
                      <Input
                        id="checkout-email"
                        type="email"
                        autoComplete="email"
                        hasError={Boolean(errors.email)}
                        aria-describedby={
                          errors.email ? "checkout-email-error" : undefined
                        }
                        {...register("email")}
                      />
                      {errors.email && (
                        <p
                          id="checkout-email-error"
                          className="mt-1 text-xs text-danger"
                        >
                          {errors.email.message}
                        </p>
                      )}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="checkout-name"
                          className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-fg-muted"
                        >
                          Full Name
                        </label>
                        <Input
                          id="checkout-name"
                          autoComplete="name"
                          hasError={Boolean(errors.fullName)}
                          aria-describedby={
                            errors.fullName ? "checkout-name-error" : undefined
                          }
                          {...register("fullName")}
                        />
                        {errors.fullName && (
                          <p
                            id="checkout-name-error"
                            className="mt-1 text-xs text-danger"
                          >
                            {errors.fullName.message}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="checkout-phone"
                          className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-fg-muted"
                        >
                          Phone
                        </label>
                        <Input
                          id="checkout-phone"
                          type="tel"
                          autoComplete="tel"
                          hasError={Boolean(errors.phone)}
                          aria-describedby={
                            errors.phone ? "checkout-phone-error" : undefined
                          }
                          {...register("phone")}
                        />
                        {errors.phone && (
                          <p
                            id="checkout-phone-error"
                            className="mt-1 text-xs text-danger"
                          >
                            {errors.phone.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </fieldset>

                  <fieldset className="space-y-4">
                    <legend className="font-serif text-xl font-medium text-fg">
                      Shipping Address
                    </legend>
                    <div>
                      <label
                        htmlFor="checkout-address"
                        className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-fg-muted"
                      >
                        Street Address
                      </label>
                      <Input
                        id="checkout-address"
                        autoComplete="street-address"
                        hasError={Boolean(errors.addressLine1)}
                        aria-describedby={
                          errors.addressLine1
                            ? "checkout-address-error"
                            : undefined
                        }
                        {...register("addressLine1")}
                      />
                      {errors.addressLine1 && (
                        <p
                          id="checkout-address-error"
                          className="mt-1 text-xs text-danger"
                        >
                          {errors.addressLine1.message}
                        </p>
                      )}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                      <div>
                        <label
                          htmlFor="checkout-city"
                          className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-fg-muted"
                        >
                          City
                        </label>
                        <Input
                          id="checkout-city"
                          autoComplete="address-level2"
                          hasError={Boolean(errors.city)}
                          aria-describedby={
                            errors.city ? "checkout-city-error" : undefined
                          }
                          {...register("city")}
                        />
                        {errors.city && (
                          <p
                            id="checkout-city-error"
                            className="mt-1 text-xs text-danger"
                          >
                            {errors.city.message}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="checkout-postal"
                          className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-fg-muted"
                        >
                          Postal Code
                        </label>
                        <Input
                          id="checkout-postal"
                          autoComplete="postal-code"
                          hasError={Boolean(errors.postalCode)}
                          aria-describedby={
                            errors.postalCode
                              ? "checkout-postal-error"
                              : undefined
                          }
                          {...register("postalCode")}
                        />
                        {errors.postalCode && (
                          <p
                            id="checkout-postal-error"
                            className="mt-1 text-xs text-danger"
                          >
                            {errors.postalCode.message}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="checkout-country"
                          className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-fg-muted"
                        >
                          Country
                        </label>
                        <Input
                          id="checkout-country"
                          autoComplete="country-name"
                          hasError={Boolean(errors.country)}
                          aria-describedby={
                            errors.country
                              ? "checkout-country-error"
                              : undefined
                          }
                          {...register("country")}
                        />
                        {errors.country && (
                          <p
                            id="checkout-country-error"
                            className="mt-1 text-xs text-danger"
                          >
                            {errors.country.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </fieldset>

                  <fieldset className="space-y-3">
                    <legend className="font-serif text-xl font-medium text-fg">
                      Delivery Method
                    </legend>
                    <label className="flex cursor-pointer items-center justify-between rounded-sm border border-border-strong bg-surface-elevated p-4">
                      <span className="flex items-center gap-3">
                        <input
                          type="radio"
                          value="standard"
                          className="accent-accent"
                          {...register("deliveryMethod")}
                        />
                        <span className="text-sm font-medium text-fg">
                          Standard Shipping (4–6 business days)
                        </span>
                      </span>
                      <span className="text-sm text-fg-muted">Free</span>
                    </label>

                    <label className="flex cursor-pointer items-center justify-between rounded-sm border border-border-strong bg-surface-elevated p-4">
                      <span className="flex items-center gap-3">
                        <input
                          type="radio"
                          value="express"
                          className="accent-accent"
                          {...register("deliveryMethod")}
                        />
                        <span className="text-sm font-medium text-fg">
                          Express Courier (1–2 business days)
                        </span>
                      </span>
                      <span className="text-sm text-fg-muted">
                        {formatMoney(DELIVERY_FEES_MINOR.express)}
                      </span>
                    </label>
                  </fieldset>

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    fullWidth
                    disabled={isSubmitting}
                  >
                    Complete Demo Checkout
                  </Button>
                </form>

                <div className="lg:col-span-5">
                  <OrderSummary
                    lines={lines}
                    deliveryMethod={deliveryMethod}
                  />
                </div>
              </div>
            </>
          )}
        </Container>
      </Section>
    </main>
  );
}

