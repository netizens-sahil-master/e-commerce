import { z } from "zod";

export const moneySchema = z.object({
  amountMinor: z.number().int().nonnegative(),
  currency: z.string().min(3).max(3),
});

export const productMediaSchema = z
  .object({
    id: z.string().min(1),
    type: z.enum(["image", "video"]),
    src: z.string().min(1),
    alt: z.string().min(1),
    width: z.number().int().positive().optional(),
    height: z.number().int().positive().optional(),
    poster: z.string().min(1).optional(),
    objectPosition: z.string().min(1).optional(),
  })
  .refine((media) => media.type !== "video" || Boolean(media.poster), {
    message: "Video media items must provide a poster image.",
  });

export const productOptionValueSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  swatch: z.string().min(1).optional(),
});

export const productOptionGroupSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  displayType: z.enum(["pills", "swatch", "select"]).optional(),
  values: z.array(productOptionValueSchema).min(1),
});

export const productVariantSchema = z.object({
  id: z.string().min(1),
  sku: z.string().min(1),
  optionValueIds: z.record(z.string(), z.string()),
  price: moneySchema.optional(),
  compareAtPrice: moneySchema.optional(),
  mediaId: z.string().min(1).optional(),
  available: z.boolean(),
});

export const productAttributeSchema = z.object({
  group: z.string().min(1).optional(),
  label: z.string().min(1),
  value: z.string().min(1),
});

export const productSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  name: z.string().min(1),
  shortDescription: z.string().min(1).optional(),
  description: z.string().min(1),
  categoryId: z.string().min(1),
  tags: z.array(z.string()),
  basePrice: moneySchema,
  compareAtPrice: moneySchema.optional(),
  media: z.array(productMediaSchema).min(1),
  optionGroups: z.array(productOptionGroupSchema),
  variants: z.array(productVariantSchema).min(1),
  attributes: z.array(productAttributeSchema),
  motionPreset: z.enum(["turn", "pack-drop", "precision", "tilt"]).optional(),
  featured: z.boolean().optional(),
  isNew: z.boolean().optional(),
  rating: z.number().min(0).max(5).optional(),
  reviewCount: z.number().int().nonnegative().optional(),
  craftNote: z.string().min(1).optional(),
  fitNote: z.string().min(1).optional(),
});

export const categorySchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  name: z.string().min(1),
  description: z.string().min(1),
  image: z.object({
    src: z.string().min(1),
    alt: z.string().min(1),
  }),
});

