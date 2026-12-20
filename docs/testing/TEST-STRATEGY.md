# Testing Strategy — InhollandSat-1 Satellite Dashboard

## Testing Pyramid

1. **Static Analysis (`npm run typecheck`, `npm run lint`)**
   - Strict TypeScript (`tsc --noEmit`) + ESM ESLint flat config (`--max-warnings=0`) covering TypeScript, React Hooks, React Refresh, `jsx-a11y` (strict), and `eslint-plugin-security`.
2. **Unit & Component Accessibility Tests (`npm run test:coverage`)**
   - **Tools:** Vitest + `jsdom` + React Testing Library + `vitest-axe`.
   - **Suites Included:**
     - `src/utils/format.test.ts` — UTC timestamps, durations, ages, stale detection, signed dB, lat/lon formatting
     - `src/utils/status.test.ts` — Astro UXDS range classification & reason explanations
     - `src/features/alerts/alertGroups.test.ts` — severity sorting, open/acknowledged/24h resolved grouping
     - `src/features/orbit/ViewSwitch.test.tsx` — `aria-pressed` interaction & axe scan
     - `src/components/DataTable/DataTable.test.tsx` — semantic headers/caption & axe scan
     - `src/components/BarChart/BarChart.test.tsx` — screen-reader summary & axe scan
     - `src/components/HelpMenu/HelpMenu.test.tsx` — Escape/focus restoration & axe scan
     - `src/components/AsyncState/PageState.test.tsx` — loading/error/retry & axe scan
     - `src/validation/telemetryValidation.test.ts` — OWASP MASVS-CODE-4 runtime validation
3. **End-to-End & WCAG 2.2 Browser Tests (`npm run test:e2e`)**
   - **Tools:** Playwright + `@axe-core/playwright` against `npm run preview`.
   - **Suite (`e2e/dashboard.a11y.spec.ts`):** Verifies all implemented pages (`/communications`, `/payload`, `/orbit?view=2d`, `/pass-history`, `/demos`), WCAG 2.2 `wcag22aa` axe scans, SC `2.5.8` pointer target sizes, Help panel Escape flow, and HTTP security headers (`CSP`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`).

## Branch-Triggered Execution

`.github/workflows/ci.yml` runs automatically on **every commit pushed to any branch** (`branches: ['**']`) and on pull requests to `main`/`develop`.
