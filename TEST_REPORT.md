# Test report

Updated: 2026-12-19

## Verified

| Check | Result |
|---|---|
| `npm run verify` | PASS — syntax, 55 regression tests, smoke test (25 assets / 221 IDs), and asset audit |
| `npm run test:e2e` | PARTIAL — 8 local Chromium tests pass; real-account session test skipped because isolated QA configuration is absent |
| `npm audit` | PASS — 0 vulnerabilities |
| `git diff --check` | PASS |
| Current local E2E database target | BLOCKED — `.env.e2e` absent; `.env.local` resolves to the production Supabase project, so no authenticated tests were run |
| Production `/api/v1/health` | FAIL — HTTP 200 but `supabase:false` |
| Live schema reconciliation migration | APPLIED — additive/data-preserving migration |
| Live schema verification SQL | PASS — all reported schema and RLS flags true |
| Vercel Production environment names | VERIFIED — `SUPABASE_URL`, `SUPABASE_ANON_KEY` are hidden; values were not printed |
| `.env.local` | IGNORED and not tracked by Git |
| `.env.e2e` | IGNORED and not tracked by Git |
| Public content detail visibility regression | PASS — publication filters are enforced for ID-based reads of posts, vacancies, challenges, and projects |
| Fix branch commits and push | PASS — changes are pushed to `fix/production-blockers` using the existing authorized keyring identity |
| GitHub 403 root cause | RESOLVED — `GH_TOKEN` selected `farhod-io` (READ); `Farhodoff` keyring identity has ADMIN |
| Branch Vercel deployment | READY — branch preview built; Deployment Protection blocks unauthenticated browser access |
| Preview environment | BLOCKED — no Preview Supabase variables, no isolated auth database |
| Production environment variable names | PASS — hidden `SUPABASE_URL` and `SUPABASE_ANON_KEY` entries exist; values intentionally not read |
| Production health | FAIL — `/api/v1/health` is HTTP 200 but `supabase:false` |
| Production browser smoke | FAIL — desktop and mobile load; profile X and mobile nav work; no failed network requests or HTTP errors; both viewports emit `SyntaxError` for `#.view` in old `app.js?v=210` |
| Vercel protection cleanup | BLOCKED — one automation bypass remains active in project settings |
| Current test database isolation | FAIL — `.env.e2e` absent; `.env.local` has the production project URL. No authenticated tests or database writes were attempted. |

Playwright covered the profile modal X/Escape/overlay behavior, validation and intercepted failure paths, guest-only profile and roadmap persistence, search/filter, mobile navigation, direct Service Worker private-cache cleanup, and local console/network errors. This is not a real auth or isolation test. Signup/login/logout/session persistence, password reset, authenticated profile/progress persistence, account switching, and two-user RLS/IDOR remain unverified; password reset UI/API is currently absent.

## Blocked / pending

- Successful real login/signup, email confirmation, refresh/logout/account switching, and authenticated database writes require a dedicated QA account. No credentials were placed in source control.
- Real authenticated test remains blocked because the dedicated isolated test project and `.env.e2e` are absent. Do not point QA at the production project.
- Production merge/deployment remains blocked: health is false, and the current app has an empty-hash selector runtime error.
- The Vercel automation bypass secret is still active and must be revoked under Project Settings → Deployment Protection → Protection Bypass for Automation.
- No merge to `main` or production deployment was performed; release gates are incomplete.

No production user data was used for browser tests. The live migration preserved existing rows and did not use `DROP TABLE`, `TRUNCATE`, or destructive operations.
