import { z } from "zod";

export const DELIVERY_FEES_MINOR = {
  standard: 0,
  express: 19900,
} as const;

export const checkoutSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  fullName: z.string().trim().min(2, "Full name is required."),
  phone: z
    .string()
    .trim()
    .min(7, "Please enter a valid phone number."),
  addressLine1: z.string().trim().min(4, "Street address is required."),
  city: z.string().trim().min(2, "City is required."),
  postalCode: z.string().trim().min(4, "Postal code is required."),
  country: z.string().trim().min(2, "Country is required."),
  deliveryMethod: z.enum(["standard", "express"]),
});

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;

