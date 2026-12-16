export interface Money {
  /** Integer minor units (e.g. 149900 = ₹1,499.00) */
  amountMinor: number;
  /** ISO 4217 currency code (e.g. "INR", "USD") */
  currency: string;
}

export type MediaKind = "image" | "video";

export interface MediaAsset {
  id: string;
  kind: MediaKind;
  src: string;
  alt: string;
  poster?: string;
  width?: number;
  height?: number;
}

