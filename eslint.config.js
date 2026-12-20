// eslint.config.js (ESM flat config for ESLint 10 + TypeScript + React 19 + WCAG a11y + Security)
import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import jsxA11y from "eslint-plugin-jsx-a11y";
import pluginSecurity from "eslint-plugin-security";
import eslintConfigPrettier from "eslint-config-prettier";

export default tseslint.config(
    {
        ignores: ["dist/**", "coverage/**", "playwright-report/**", "test-results/**", "node_modules/**", "scripts/**"],
    },
    js.configs.recommended,
    ...tseslint.configs.recommendedTypeChecked,
    pluginSecurity.configs.recommended,
    {
        files: ["**/*.{ts,tsx}"],
        ...jsxA11y.flatConfigs.strict,
        languageOptions: {
            ...jsxA11y.flatConfigs.strict.languageOptions,
            ecmaVersion: 2022,
            globals: {
                ...globals.browser,
            },
        },
        settings: {
            "jsx-a11y": {
                polymorphicPropName: "as",
            },
        },
    },
    {
        files: ["**/*.{ts,tsx}"],
        languageOptions: {
            ecmaVersion: 2022,
            globals: {
                ...globals.browser,
            },
            parserOptions: {
                project: ["./tsconfig.app.json", "./tsconfig.node.json"],
                tsconfigRootDir: import.meta.dirname,
            },
        },
        plugins: {
            "react-hooks": reactHooks,
            "react-refresh": reactRefresh,
        },
        rules: {
            ...reactHooks.configs.recommended.rules,
            "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
            "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
            "@typescript-eslint/no-explicit-any": "error",
            "no-console": ["warn", { allow: ["warn", "error"] }],
        },
    },
    {
        files: ["**/*.{js,mjs,cjs}", "vitest.config.ts", "playwright.config.ts", "e2e/**/*.{ts,tsx}"],
        ...tseslint.configs.disableTypeChecked,
        languageOptions: {
            ecmaVersion: 2022,
            globals: {
                ...globals.browser,
                ...globals.node,
            },
        },
    },
    {
        files: ["**/*.{test,spec}.{ts,tsx}", "e2e/**/*.{ts,tsx}"],
        rules: {
            "@typescript-eslint/no-unsafe-assignment": "off",
            "@typescript-eslint/no-unsafe-call": "off",
            "@typescript-eslint/no-unsafe-member-access": "off",
        },
    },
    {
        rules: {
            // High false-positive rate on typed TypeScript Record/enum lookups (reviewed manually)
            "security/detect-object-injection": "off",
        },
    },
    eslintConfigPrettier,
);
