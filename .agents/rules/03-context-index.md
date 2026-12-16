# Storefront Context & Skill Index

Read ONLY the context file or skill that matches your current task — never load everything unnecessarily.

## Context Specs (`storefront-context/`)
| Topic | File | Use For |
| :--- | :--- | :--- |
| Overview | `storefront-context/README.md` | Quick orientation & how specs map to phases |
| Architecture & Layers | `storefront-context/ARCHITECTURE-AND-LAYERS.md` | FSD-lite folder rules, adapter contracts, data repository pattern |
| Data & Variant Contracts | `storefront-context/DATA-AND-VARIANT-CONTRACTS.md` | `Product`, `ProductOptionGroup`, `ProductVariant`, `Money`, multi-category examples |
| Motion & Media Spec | `storefront-context/MOTION-AND-MEDIA-SPEC.md` | `animation.config.ts`, section motion rules, GSAP vs Motion, `AppVideo`, CLS=0 |
| Phased Execution Tracker | `storefront-context/PHASED-EXECUTION-TRACKER.md` | Phase 0 → Phase 6 deliverables and exit criteria |

## Domain Skills (`.agents/skills/`)
| Skill | Use When |
| :--- | :--- |
| `clean-code` | Writing, refactoring, or reviewing any TypeScript/React code |
| `storefront-fsd-architecture` | Creating folders, components, routes, adapters, or checking import boundaries |
| `storefront-catalog-and-variants` | Working on `products`, `categories`, `variants`, `optionGroups`, `formatMoney`, or `src/data/` |
| `storefront-motion-and-media` | Working on `AppImage`, `AppVideo`, `MediaFrame`, `Motion`, `GSAP`, `Lenis`, or `animation.config.ts` |
| `storefront-cart-and-checkout` | Working on `cart.store.ts`, `CartDrawer`, `/checkout`, Zod schemas, or `DemoResultBanner` |
| `storefront-accessibility-and-seo` | Working on keyboard nav, `prefers-reduced-motion`, `next/metadata`, `not-found`, responsive audit |
| `storefront-testing-and-qa` | Writing Vitest unit tests, RTL component tests, Playwright E2E tests, or running release checks |

