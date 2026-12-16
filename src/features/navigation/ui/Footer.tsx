import { siteConfig } from "@/shared/config/site.config";
import { AppLink, Container } from "@/shared/ui";

/**
 * Editorial storefront footer driven by siteConfig.
 */
export function Footer() {
  return (
    <footer className="border-t border-border bg-surface/60 py-12 sm:py-16">
      <Container>
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <AppLink
              href="/"
              className="font-serif text-2xl font-medium tracking-tight text-fg"
            >
              {siteConfig.name}
            </AppLink>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-fg-muted">
              {siteConfig.tagline}
            </p>
          </div>

          {siteConfig.footerColumns.map((column) => (
            <div key={column.title}>
              <h2 className="text-xs font-medium uppercase tracking-widest text-fg">
                {column.title}
              </h2>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.href + link.label}>
                    <AppLink
                      href={link.href}
                      className="text-sm text-fg-muted hover:text-fg"
                    >
                      {link.label}
                    </AppLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-border pt-6 text-xs text-fg-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {siteConfig.name}. All rights reserved.</p>
          <p>Flexible Storefront — Category-Agnostic Architecture</p>
        </div>
      </Container>
    </footer>
  );
}
