/**
 * Returns `href` only when it is a safe relative internal storefront route.
 * Blocks protocol-relative (`//...`) and backslash-prefixed (`/\...`) redirects.
 */
export function sanitizeInternalHref(href?: string): string | undefined {
  if (!href) return undefined;
  if (
    !href.startsWith("/") ||
    href.startsWith("//") ||
    href.startsWith("/\\")
  ) {
    return undefined;
  }
  return href;
}

