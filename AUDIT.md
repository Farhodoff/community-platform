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
| AEU-004 | Medium | Baseline verification lacked browser coverage. Added Playwright desktop/mobile journeys; real signup, confirmation, login/session/logout, recovery, profile/progress, account switching, and two-user RLS tests now pass against isolated local Supabase. | COMPLETED locally; production browser smoke pending |
| AEU-005 | High | The original checked-in profile policy could allow self-promotion. The repository schema now restricts profile column grants and guards role changes. Live roles are in `user_roles`; its own-role SELECT policy was preserved, and the migration revoked broad table grants from `PUBLIC`, `anon`, and `authenticated`. Post-migration catalog verification found no such grants. The API now authorizes against this table and falls back to `profiles.role` only when the legacy schema is detected. | COMPLETED for live `user_roles`; broader schema compatibility remains blocked |
| AEU-006 | Medium | The Service Worker cached every successful GET response, including private `/api/` responses, then returned them offline. Cache version `aeu-v17` now excludes all API requests, removes old app caches, and clears cached API entries on activation/logout. | COMPLETED; unit and browser E2E verified |
| AEU-007 | Medium | Modal lifecycle behavior was split across native `method="dialog"` submission, per-feature close handlers, and form listeners. The `dialog-manager.js` controller centralizes opening, closing, focus/scroll handling, keyboard dismissal, overlay dismissal, and unsaved-change confirmation. | COMPLETED; browser E2E verified |
| AEU-008 | High | Live catalogs confirmed `profiles.full_name`, `user_progress.lesson_id/status`, and content field names differ from the API contract; required tables were absent. Added a data-preserving compatibility migration, mapped the API to live names, and added readiness checks. | COMPLETED — live migration applied and all verification flags passed |
| AEU-009 | Medium | Startup built a CSS selector directly from `location.hash`; empty hashes and Supabase recovery-token fragments could throw `SyntaxError` and stop initialization before Service Worker registration. Route lookup now uses `getElementById` and checks the `.view` class. | COMPLETED locally — empty-hash and recovery-fragment browser tests pass; production still serves old code |
| AEU-010 | Medium | Public content detail requests filtered only by ID, bypassing the publication filter used by collection reads. Public detail queries now retain the `is_published`/`is_active` filter; a regression test covers posts, vacancies, challenges, and projects. | COMPLETED locally; production deployment pending |
| AEU-011 | Medium | Authenticated Vercel CLI health check created a persistent automation deployment-protection bypass secret for the project. The audit-created entry was revoked and a subsequent protection-bypass listing returned zero entries. | COMPLETED — no bypass entry remains |
| AEU-012 | High | Playwright loaded `.env.local` into its local web server, allowing tests to target the production Supabase project. E2E startup now clears normal Supabase variables, requires a distinct HTTPS test project for authenticated tests, rejects service-role keys, and only allows localhost base URLs. | COMPLETED locally — production host and service-role rejection checks pass |

## Final release gate (2026-12-19)

- `.env.e2e` targets a fresh local Docker Supabase instance; Playwright clears production Supabase variables and refuses production targets. Local accounts/data are isolated from production.
- Latest verification: `npm run verify` passes 61 tests; Playwright passes all 16 desktop/mobile and real-auth local journeys; `npm audit` reports 0 vulnerabilities; `git diff --check` passes.
- Real local signup/email confirmation, login/session persistence/logout, recovery/password update, profile/progress persistence, two-user RLS/IDOR, account switching, modal dismissal, mobile navigation, and Service Worker cache cleanup passed.
- New additive health-readiness grant migration was applied to production and local QA; verification confirmed the three anonymous schema-check grants and RLS on all three user-data tables.
- Production health still returns HTTP 200 with `supabase:false`. Production browser smoke previously found the old `app.js?v=210` `#.view` selector runtime error on desktop and mobile.
- The audit-created Vercel automation bypass was revoked; verification returned zero bypass entries. Production variables are confirmed hidden through explicit project-scoped Vercel CLI commands.
- Fix branch contains previously pushed commits plus new local, uncommitted changes. No merge to `main` or production deployment was performed; production gates remain incomplete.
- **Release status: BLOCKED — not production ready.**

## Audit coverage

| Area | Status | Evidence / limitation |
|---|---|---|
| Repository state, package scripts, runtime, API, schema, app modules, and docs | IN PROGRESS | Targeted review and regression tests; full interaction inventory and authenticated workflows remain. |
| Security review | COMPLETED for tested paths | Live role grants/RLS verification passed; local two-user profile/progress isolation tests pass. Production deployment remains pending. |
| Live Supabase schema and RLS | COMPLETED for reconciled API schema | Earlier data-preserving migration plus the additive health-readiness grant are applied and verified; no destructive/data-changing operations were used. |
| Production browser journeys | BLOCKED | Production remains on the prior deployment and reports `supabase:false`; the prior browser smoke observed the `#.view` runtime error. |
| Vercel configuration and deployment | BLOCKED | Hidden Production variables `SUPABASE_URL` and `SUPABASE_ANON_KEY` are confirmed. Live health is still false because the current production deployment predates the fix. |

## Validation record

- Latest `npm run verify`: PASS (61 tests; syntax, smoke test, and asset audit passed).
- Latest `npm run test:e2e`: PASS (16 Playwright tests, including two real accounts against local isolated Supabase).
- Latest `npm audit`: PASS (0 dependency vulnerabilities).
- Latest `git diff --check`: PASS; `.env.local` and `.env.e2e` are ignored and untracked.
- E2E safety guards: PASS (production Supabase URL and service-role key rejected).
- Production read-only smoke: FAIL (HTTP 200 and no failed network requests; runtime `#.view` error in both viewports; profile X and mobile navigation responded).
- Production `/api/v1/health`: FAIL (`supabase:false`).
- Vercel automation bypass: PASS (audit-created bypass revoked; zero entries remain).
- Live authenticated integration and production deployment: NOT VERIFIED.

## Current blockers / required manual actions

1. Merge/push the verified branch and trigger the Vercel Production deployment for the confirmed project.
2. Verify production health plus browser smoke. Require `supabase:true`, schema readiness, and no console/network/runtime errors before marking release ready.

## Severity definitions

- **Critical** — direct, high-impact compromise or data loss without meaningful preconditions.
- **High** — substantial security, data-integrity, or core-user-journey failure.
- **Medium** — important functionality or reliability issue with limited impact or a workaround.
- **Low** — minor usability, maintainability, or presentation issue.
