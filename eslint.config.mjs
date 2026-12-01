import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: [
      "**/node_modules/**",
      "**/.next/**",
      "**/dist/**",
      "**/coverage/**",
      "**/next-env.d.ts",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "@typescript-eslint/consistent-type-imports": "warn",
    },
  },
  {
    // Architecture rules R1/R2/R5 from the implementation plan.
    // The renderer must stay portable: no framework, no Tailwind, no motion lib.
    files: ["packages/renderer/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "tailwindcss",
              message: "R2: the renderer uses hand-written CSS, never Tailwind.",
            },
            {
              name: "motion",
              message: "R5: renderer animation is CSS + the vanilla runtime.",
            },
            {
              name: "framer-motion",
              message: "R5: renderer animation is CSS + the vanilla runtime.",
            },
          ],
          patterns: [
            {
              group: ["next", "next/*", "@pf/web", "@pf/web/*"],
              message: "R1: the renderer must stay framework-agnostic.",
            },
          ],
        },
      ],
    },
  },
);
