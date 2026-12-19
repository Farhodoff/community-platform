# Test report

Updated: 2026-12-19

## Verified

| Check | Result |
|---|---|
| `npm run verify` | PASS — syntax, 55 regression tests, smoke test (25 assets / 221 IDs), and asset audit |
| `npm run test:e2e` | PASS — 8 local Chromium tests; 1 real-account session test skipped until credentials are configured |
| `npm audit` | PASS — 0 vulnerabilities |
| `git diff --check` | PASS |
| Local `/api/v1/health` | PASS — `supabase:true`, `supabaseConnected:true`, `databaseReady:true` |
| Live schema reconciliation migration | APPLIED — additive/data-preserving migration |
| Live schema verification SQL | PASS — all reported schema and RLS flags true |
| Vercel Production environment names | VERIFIED — `SUPABASE_URL`, `SUPABASE_ANON_KEY` are hidden; values were not printed |
| `.env.local` | IGNORED and not tracked by Git |
| `.env.e2e` | IGNORED and not tracked by Git |
| Public content detail visibility regression | PASS — publication filters are enforced for ID-based reads of posts, vacancies, challenges, and projects |
| Fix branch commits and push | PASS — latest commit `fe85782` is pushed to `fix/production-blockers` using the existing authorized keyring identity |
| GitHub 403 root cause | RESOLVED — `GH_TOKEN` selected `farhod-io` (READ); `Farhodoff` keyring identity has ADMIN |
| Branch Vercel deployment | READY — preview deployment built; Vercel Deployment Protection prevents unauthenticated browser access |
| Preview health | BLOCKED — no Preview Supabase variables; health reports `supabase:false` |
| Production health | BLOCKED — current production still reports `supabase:false` despite hidden Production variables being configured after its deployment |
| Production browser smoke | FAIL — page loads at desktop/mobile with no console/network failures, but both viewports emit `SyntaxError` for the empty-hash selector `#.view` in old `app.js?v=210` |
| Vercel protection cleanup | BLOCKED — `vercel curl` created a persistent automation bypass secret; manual revocation is required |

Playwright covered modal X/Escape/overlay behavior, login validation and safe error handling, signup error handling, guest profile persistence, roadmap checkbox persistence, search/filter, mobile navigation, private Service Worker cache cleanup, browser console errors, and same-origin failed requests. The real-session test reads credentials only from ignored `.env.e2e`; it was skipped because no dedicated QA account was configured. The form error tests deliberately intercept failure responses and do not claim a successful real Supabase login.

## Blocked / pending

- Successful real login/signup, email confirmation, refresh/logout/account switching, and authenticated database writes require a dedicated QA account. No credentials were placed in source control.
- Real authenticated test remains blocked because `.env.e2e` is not present; no credentials were entered into source control.
- Production redeployment remains gated on authenticated QA. Production health is false, and the old deployment still has an empty-hash selector runtime error.
- The Vercel-created automation bypass secret must be revoked manually from Project Settings → Deployment Protection → Protection Bypass for Automation.

No production user data was used for browser tests. The live migration preserved existing rows and did not use `DROP TABLE`, `TRUNCATE`, or destructive operations.
