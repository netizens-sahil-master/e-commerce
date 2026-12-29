const UNSAFE_HREF_CHARS_RE = /[\u0000-\u001f\u007f\\]/;

/**
 * Returns `href` only when it is a safe relative internal storefront route.
 * Blocks protocol-relative (`//...`), backslash (`\`), and ASCII control-character
 * open-redirect payloads.
 */
export function sanitizeInternalHref(href?: string): string | undefined {
  if (!href) return undefined;
  if (
    !href.startsWith("/") ||
    href.startsWith("//") ||
    UNSAFE_HREF_CHARS_RE.test(href)
  ) {
    return undefined;
  }
  return href;
}

