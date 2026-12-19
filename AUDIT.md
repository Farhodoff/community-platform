# Production readiness audit

Audit started: 2026-12-19
Scope: source and configuration in this checkout, starting with P0. This document is a
working record; statuses reflect evidence available so far, not production readiness.

## Confirmed findings

| ID | Severity | Finding and root cause | Status |
|---|---|---|---|
| AEU-001 | High | Local Supabase settings use `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`, but the Node API only loaded `.env` and `SupabaseGateway` only read `SUPABASE_URL` and `SUPABASE_ANON_KEY`. Added `.env.local` loading, compatible publishable-key aliases, URL validation, and an Auth settings connectivity check. | COMPLETED locally; live data schema remains a separate blocker |
| AEU-002 | High | Existing interface and persistence need an end-to-end audit: primary roadmap progress, projects, dashboard activity, challenges, profiles, and several community elements are backed by browser-local values or built-in sample data, while separate cloud APIs exist. Targeted cloud sync and profile flows are improved, but full account-backed behavior is not established. | IN PROGRESS |
| AEU-003 | Medium | Supabase schema is supplied as a single `schema.sql` rather than a complete versioned migration history; policy creation is not uniformly rerunnable. | IN PROGRESS |
| AEU-004 | Medium | Baseline verification lacked browser coverage. Added Playwright desktop/mobile journeys for UI and persistence; live successful authentication and production journeys still require a dedicated QA account and deployed commit. | IN PROGRESS |
| AEU-005 | High | The original checked-in profile policy could allow self-promotion. The repository schema now restricts profile column grants and guards role changes. Live roles are in `user_roles`; its own-role SELECT policy was preserved, and the migration revoked broad table grants from `PUBLIC`, `anon`, and `authenticated`. Post-migration catalog verification found no such grants. The API now authorizes against this table and falls back to `profiles.role` only when the legacy schema is detected. | COMPLETED for live `user_roles`; broader schema compatibility remains blocked |
| AEU-006 | Medium | The Service Worker cached every successful GET response, including private `/api/` responses, then returned them offline. Cache version `aeu-v17` now excludes all API requests, removes old app caches, and clears cached API entries on activation/logout. | COMPLETED; unit and browser E2E verified |
| AEU-007 | Medium | Modal lifecycle behavior was split across native `method="dialog"` submission, per-feature close handlers, and form listeners. The `dialog-manager.js` controller centralizes opening, closing, focus/scroll handling, keyboard dismissal, overlay dismissal, and unsaved-change confirmation. | COMPLETED; browser E2E verified |
| AEU-008 | High | Live catalogs confirmed `profiles.full_name`, `user_progress.lesson_id/status`, and content field names differ from the API contract; required tables were absent. Added a data-preserving compatibility migration, mapped the API to live names, and added readiness checks. | COMPLETED — live migration applied and all verification flags passed |
| AEU-009 | Medium | On a fresh page with no URL hash, startup queried the invalid selector `#.view`; the uncaught selector error stopped initialization before Service Worker registration. Guarded the lookup when the hash is empty. | COMPLETED — browser console and Service Worker E2E passed |
| AEU-010 | Medium | Public content detail requests filtered only by ID, bypassing the publication filter used by collection reads. Public detail queries now retain the `is_published`/`is_active` filter; a regression test covers posts, vacancies, challenges, and projects. | COMPLETED locally; production deployment pending |
| AEU-011 | Medium | Authenticated Vercel CLI health check created a persistent automation deployment-protection bypass secret for the project. It is not stored in the repository. | BLOCKED — revoke the generated secret in Project Settings → Deployment Protection → Protection Bypass for Automation |

## Final release gate (2026-12-19)

- Current `.env.e2e` is absent. `.env.local` targets the production Supabase project, so authenticated test execution is unsafe and was not attempted.
- Latest automated verification: 55 unit/regression tests pass; local Playwright has 8 passing UI/local-storage tests and 1 skipped real-account test; `npm audit` reports 0 vulnerabilities.
- Signup/login/logout/session, password reset, authenticated profile/progress persistence, account switching, and two-user RLS/IDOR tests are not verified. Password reset UI/API is not present.
- Production health returns HTTP 200 but `supabase:false`. Production browser smoke found the old `app.js?v=210` `#.view` selector runtime error in desktop and mobile contexts.
- Project protection settings still show one automation bypass secret. Preview has no Supabase configuration and remains protected.
- Fix branch is pushed and is a fast-forward from `main`, but no merge or production deployment was performed because release gates are not satisfied.
- **Release status: BLOCKED — not production ready.**

## Audit coverage

| Area | Status | Evidence / limitation |
|---|---|---|
| Repository state, package scripts, runtime, API, schema, app modules, and docs | IN PROGRESS | Targeted review and regression tests; full interaction inventory and authenticated workflows remain. |
| Security review | IN PROGRESS | Live role grants and RLS verification passed; authenticated cross-user integration tests remain blocked on a dedicated QA account. |
| Live Supabase schema and RLS | COMPLETED for current API schema | Migration applied; read-only verification flags confirm required columns, constraints, indexes, tables, and RLS. |
| Production browser journeys | BLOCKED | Requires a dedicated QA account; local E2E avoids production writes and does not claim successful real authentication. |
| Vercel configuration and deployment | IN PROGRESS | Hidden Production values `SUPABASE_URL` and `SUPABASE_ANON_KEY` are configured. Current production deployment predates them and still reports `supabase:false`; deploy and recheck remain. |

## Validation record

- Baseline `npm run verify`: PASS (25 tests; syntax, smoke test, and asset audit passed).
- Latest `npm run verify`: PASS (54 tests; syntax check, smoke test, and asset audit passed).
- Latest `npm audit`: PASS (0 dependency vulnerabilities).
- Latest `npm run test:e2e`: PASS (8 Playwright browser tests; local Supabase health was true).
- `git diff --check`: PASS.
- Live integration and deployment: NOT RUN.

## Current blockers / required manual actions

1. Deploy the tested commit so the existing Production Supabase variables become active, then verify production `/api/v1/health` and run a production browser smoke test.
2. Provide a dedicated QA account through a secure local-only method before running real authenticated profile/progress/session journeys; do not use production user data.

## Severity definitions

- **Critical** — direct, high-impact compromise or data loss without meaningful preconditions.
- **High** — substantial security, data-integrity, or core-user-journey failure.
- **Medium** — important functionality or reliability issue with limited impact or a workaround.
- **Low** — minor usability, maintainability, or presentation issue.
