import { configDefaults, defineConfig, mergeConfig } from "vitest/config";
import viteConfig from "./vite.config";

export default mergeConfig(
    viteConfig,
    defineConfig({
        test: {
            globals: true,
            environment: "jsdom",
            setupFiles: ["./src/setupTests.ts"],
            exclude: [...configDefaults.exclude, "e2e/**"],
            coverage: {
                provider: "v8",
                all: false,
                reporter: ["text", "html", "lcov"],
                include: ["src/**/*.{ts,tsx}"],
                exclude: [
                    "dist/**",
                    "node_modules/**",
                    "src/setupTests.ts",
                    "src/vitest.d.ts",
                    "e2e/**",
                    "**/*.config.*",
                    "**/*.test.{ts,tsx}",
                ],
                thresholds: {
                    lines: 80,
                    functions: 70,
                    branches: 75,
                    statements: 80,
                },
            },
        },
    }),
);
