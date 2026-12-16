# CLAUDE.md

Read and follow `AGENTS.md` as the master contract for this repository.

Quick reminders:
- **Architecture:** FSD-lite (`src/app/`, `src/features/`, `src/entities/`, `src/shared/`, `src/data/`). Never create `src/components/`.
- **Adapters:** Always use `AppImage`, `AppVideo`, and `AppLink` from `src/shared/ui/` — never raw `next/image` or `next/link`.
- **Category-Agnostic:** Zero `if (category === ...)` conditionals. Use generic `optionGroups`, `variants`, and `attributes`.
- **Rules & Skills:** Check `.agents/rules/` and `.agents/skills/` before implementing any feature.
- **Blueprint:** `PROJECT_BLUEPRINT.md` is the master phase and architecture reference.

