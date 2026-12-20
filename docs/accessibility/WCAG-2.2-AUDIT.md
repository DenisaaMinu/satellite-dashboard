# WCAG 2.2 Level AA Accessibility Audit — InhollandSat-1 Satellite Dashboard

- **Standard:** W3C WCAG 2.2 Level AA
- **Automated Verification:** `eslint-plugin-jsx-a11y` (strict), `vitest-axe`, `@axe-core/playwright` (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`)

## WCAG 2.2 New Level A & AA Criteria Mapping

| Criterion                             | Level | InhollandSat-1 Implementation                                                                                                          | Automated Check               | Manual Sign-Off                                                   |
| :------------------------------------ | :---- | :------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------- | :---------------------------------------------------------------- |
| `2.4.11 Focus Not Obscured (Minimum)` | AA    | `scroll-padding-top: calc(var(--topbar-height, 78px) + 1rem)` in `src/styles/accessibility.css`                                        | Partial                       | [ ] Tab through all pages with topbar visible                     |
| `2.5.7 Dragging Movements`            | AA    | `Globe3D.tsx` provides single-pointer buttons (Rotate W/E/N/S, Zoom +/-, Reset) + `ViewSwitch` to 2D map                               | Component render              | [ ] Verify 3D globe navigation using clicks/keyboard only         |
| `2.5.8 Target Size (Minimum)`         | AA    | Minimum `36px–44px` hit areas on `ViewSwitch`, `HealthMenu`, `HelpMenu`, `AlertList`, `Globe3D` controls, and `PageError` retry button | `e2e/dashboard.a11y.spec.ts`  | [ ] Confirm all sidebar links and chart actions >= 24x24 CSS px   |
| `3.2.6 Consistent Help`               | A     | `HelpMenu` anchored in `TopBar` in the same position across every tab                                                                  | `HelpMenu.test.tsx`, E2E      | [ ] Verify help button order on all 8 tabs                        |
| `3.3.7 Redundant Entry`               | A     | `OrbitPage.tsx` persists `?view=2d` / `?view=3d` in URL search params                                                                  | `telemetryValidation.test.ts` | [ ] Refresh browser on `/orbit?view=2d` and confirm view persists |
| `3.3.8 Accessible Authentication`     | AA    | No authentication flow in current phase (N/A)                                                                                          | N/A                           | [x] N/A — Read-only operator telemetry                            |

## Additional Core WCAG 2.2 AA Controls Implemented

- **Skip to Main Content (`2.4.1`):** `AppShell.tsx` renders `.skip-link` targeting `<main id="main-content" tabIndex={-1}>`.
- **Non-Color Status Encoding (`1.4.1`):** `StatusBadge` pairs Astro UXDS status colors with distinct SVG icons and labels; `AlertList` uses clear text labels.
- **Data Visualizations & Tables (`1.1.1`, `1.3.1`):** `BarChart`, `StorageChart`, `GroundTrackMap`, and `Globe3D` provide descriptive `aria-label` summaries; `DataTable` renders `<caption>` and `<th scope="col">`.
- **Keyboard Escape & Focus Restoration (`2.1.1`, `2.4.3`):** `HealthMenu` and `HelpMenu` close on `Escape` and restore focus to their trigger buttons.
- **Reduced Motion (`2.3.3`):** `src/styles/accessibility.css` honors `@media (prefers-reduced-motion: reduce)`.

## Manual Screen Reader Sign-Off Log

| Date       | Auditor | Assistive Tech / Browser | Automated Scan         | Notes                                     |
| :--------- | :------ | :----------------------- | :--------------------- | :---------------------------------------- |
| YYYY-MM-DD | Petros  | NVDA / Edge or Chrome    | Run `npm run test:e2e` | Complete manual pass before final grading |
