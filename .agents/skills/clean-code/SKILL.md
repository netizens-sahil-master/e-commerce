---
name: clean-code
description: >-
  Clean-code engineering standards for writing, refactoring, and reviewing production TypeScript and React code in the Flexible Storefront. Use when creating features, utilities, hooks, or reviewing PRs.
---

# Clean Code Skill

## Decision Priority Order
1. **Correctness** (types, variant matching, cart totals, hydration safety)
2. **Accessibility & Performance** (keyboard nav, reduced-motion, CLS = 0)
3. **FSD-lite Layer Boundaries** (unidirectional imports, shared adapters)
4. **Simplicity & Readability** (shallow nesting, early returns, clear names)
5. **DRY & YAGNI** (zero duplication, no speculative code)

## Mandatory Standards
- **Check Existing Helpers First:** Before writing any utility or hook, inspect `src/shared/lib/`, `src/shared/hooks/`, `src/entities/*/model/`, and `src/features/cart/model/`.
- **Type Safety:** Strict TypeScript; `import type` for type-only imports; Zod schemas for runtime validation (`product.schema.ts`, `checkout.schema.ts`); no `any`.
- **Single-Purpose Functions:** Keep functions small and focused. Use early guard clauses instead of deep `if/else` trees.
- **No Magic Values:** Put animation timings in `animation.config.ts`, store settings in `site.config.ts`, and colors in `src/styles/tokens.css`.
- **Intentional Naming:** Prefer `selectedVariant`, `compareAtPrice`, `optionValueIds` over vague names like `data`, `temp`, `item`.

## Strict Prohibitions
- **NO `src/components/` dumping ground.**
- **NO raw `next/image` or `next/link` imports** outside `src/shared/ui/`.
- **NO category conditionals** (`if (category === "clothing")`).
- **NO dead code**, unused imports, or commented-out blocks.
- **NO empty or blind `catch` blocks** (`catch {}` / `.catch(() => {})`) — narrow expected errors explicitly and log/handle unexpected ones.
- **NO floating-point money** — always integer minor units (`amountMinor`).

