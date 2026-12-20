# ADR-001: Quality, WCAG 2.2 Accessibility, and OWASP MASVS Scoping for InhollandSat-1

- **Status:** Accepted
- **Context:** Course rubrics `1925ADPRIA` (Project Implementation) and `1925ADFD2A` (Frontend Development 2) require maintainable code quality, WCAG 2.2 compliance, branch-triggered automated unit/E2E tests, process documentation, and OWASP MASVS security verification on `satellite-dashboard`.

## Decision 1: ESM ESLint 10 Flat Config with Scoped a11y & Security Plugins

- Extend the repository's ESLint 10 flat config with `typescript-eslint`, `eslint-plugin-jsx-a11y` (`strict`), `eslint-plugin-security`, and `eslint-config-prettier`, enforced at zero warnings (`--max-warnings=0`) locally via Husky/`lint-staged` and in GitHub Actions.
- **Note on Rubric Reference to React Native ESLint:** Because `satellite-dashboard` is a Vite + React 19 web application (not React Native), we apply the equivalent strict React + TypeScript + `jsx-a11y` ESLint flat-config ruleset.

## Decision 2: Single-Pointer 3D Globe Controls & URL-Synced View State

- CesiumJS 3D globe navigation relies on pointer dragging by default. Adding explicit Rotate, Zoom, and Reset buttons inside `Globe3D.tsx` alongside the 2D `GroundTrackMap` alternative satisfies WCAG 2.2 SC `2.5.7` (Dragging Movements) and SC `2.5.8` (Target Size).
- Persisting `?view=2d` / `?view=3d` in URL search parameters via `OrbitPage.tsx` and `sanitizeMapView()` satisfies WCAG 2.2 SC `3.3.7` (Redundant Entry) and OWASP `MASVS-CODE-4`.

## Decision 3: Cesium-Compatible CSP & Transparent OWASP MASVS v2.1.0 Web Scoping

- Deliver HTTP security headers via `vite.config.ts` (`preview.headers`) and production web server headers (never `<meta>` for `frame-ancestors`), permitting only `worker-src 'self' blob:` and `'wasm-unsafe-eval'` required for CesiumJS while keeping `frame-ancestors 'none'` and `object-src 'none'`.
- Keep Cesium `NaturalEarthII` imagery offline with `geocoder={false}` to eliminate external tracking and third-party API keys (`MASVS-CRYPTO-2`, `MASVS-PRIVACY-2`).
