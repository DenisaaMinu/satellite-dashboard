# Contributing to InhollandSat-1 Satellite Dashboard

## Branching & Agile Feedback Workflow

1. Branch feature work from `main` (e.g., `feature/petros-tabs` -> `feat/rubric-compliance-hardening`).
2. Keep commits atomic and reviewable using Conventional Commits (enforced by Commitlint).
3. Demonstrate newly developed functionality to clients and lecturers at least every other week, logging feedback as tracked issues/PRs.

## Commit Format

`<type>(<scope>): <short description>`

Allowed types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`, `security`.

## Pre-Merge Verification Checklist

- [ ] `npm run typecheck` passes
- [ ] `npm run lint` passes with zero warnings (`--max-warnings=0`)
- [ ] `npm run test:coverage` passes
- [ ] `npm run build && npm run test:e2e` passes with zero WCAG 2.2 AA violations
- [ ] All 4 GitHub Actions jobs (`lint-and-typecheck`, `unit-tests`, `e2e-and-wcag`, `security-and-sbom`) are green
