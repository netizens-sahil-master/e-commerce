import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/shared/ui/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "next/image",
              message: "Use AppImage from @/shared/ui instead of next/image.",
            },
            {
              name: "next/link",
              message: "Use AppLink from @/shared/ui instead of next/link.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/entities/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "next/image",
              message: "Use AppImage from @/shared/ui instead of next/image.",
            },
            {
              name: "next/link",
              message: "Use AppLink from @/shared/ui instead of next/link.",
            },
          ],
          patterns: [
            {
              group: ["@/features/*", "@/app/*", "@/data/*"],
              message: "entities/ may only import from shared/.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/shared/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/entities/*", "@/features/*", "@/app/*", "@/data/*"],
              message: "shared/ must have zero domain or feature dependencies.",
            },
          ],
        },
      ],
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "playwright-report/**",
    "test-results/**",
  ]),
]);

export default eslintConfig;
