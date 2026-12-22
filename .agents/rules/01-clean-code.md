# Clean Code & TypeScript Rules

1. **Strict TypeScript:**
   - Never use `any`, `@ts-ignore`, or unsafe type assertions without a runtime guard.
   - Always use `import type { ... }` for type-only imports.
   - Validate external/form inputs with Zod schemas (`product.schema.ts`, `checkout.schema.ts`).

2. **DRY & Single Source of Truth:**
   - Search `src/shared/lib/`, `src/shared/hooks/`, `src/entities/*/model/` before creating a new utility or hook.
   - Never duplicate price formatting (use `formatMoney()`), class merging (use `cn()`), or variant matching logic (use `product.selectors.ts`).

3. **YAGNI, Lean Code & Explicit Error Handling:**
   - Zero dead code, unused imports, commented-out blocks, or speculative abstractions.
   - **Never write empty or blind `catch` blocks** (`catch {}` or `.catch(() => {})`). Always narrow expected errors explicitly (e.g., `error instanceof DOMException && (error.name === "AbortError" || error.name === "NotAllowedError")`) and log or handle unexpected errors.
   - Keep functions small, single-purpose, and shallow (prefer early returns over nested `if/else`).

4. **Naming, Constants & Repeated Maps:**
   - Use intention-revealing names (`selectedVariant`, `compareAtPrice`, `optionValueIds`) — never vague names (`data`, `item`, `temp`, `res`).
   - No magic numbers or magic strings — **never hardcode `setTimeout` / `setInterval` delays, scroll delays, or animation durations inline**; always declare them in advance in `src/shared/animations/animation.config.ts` (or typed config like `site.config.ts`) and reference them by name.
   - **No inline literal arrays in repeated JSX `.map(...)` calls** (e.g., `[1, 2, 3, 4, 5].map(...)`). Hoist fixed scales/lists to module-scope `as const` constants (e.g., `STAR_SCALE`, `REVIEW_FILTER_STARS`), and when the mapped UI appears in 2+ places, extract a reusable primitive in `src/shared/ui/` (e.g., `<StarRating />`).

5. **Single Source of Truth for Docs & Rules:**
   - Never duplicate the same rule across multiple `.md` files. Update **one** canonical rule/doc file per concern and reference it from other rules or skills.

6. **Verification:**
   - After any non-trivial edit, run `npx tsc --noEmit` and `npm run lint`, plus relevant Vitest tests.

