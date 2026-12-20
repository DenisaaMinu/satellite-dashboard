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
                reporter: ["text", "html", "lcov"],
                exclude: ["node_modules/**", "src/setupTests.ts", "src/vitest.d.ts", "e2e/**", "**/*.config.*"],
                thresholds: {
                    lines: 60,
                    functions: 60,
                    branches: 55,
                    statements: 60,
                },
            },
        },
    }),
);
