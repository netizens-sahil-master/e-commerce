import { siteConfig } from "@/shared/config/site.config";

export interface FormatMoneyOptions {
  currency?: string;
  locale?: string;
}

/**
 * Format integer minor units (e.g. 149900 -> ₹1,499.00) using Intl.NumberFormat.
 */
export function formatMoney(
  amountMinor: number,
  options: FormatMoneyOptions = {},
): string {
  const currency = options.currency ?? siteConfig.currency;
  const locale = options.locale ?? siteConfig.locale;
  const amountMajor = amountMinor / 100;

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: amountMinor % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amountMajor);
}

