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
| Local fix branch commit | PASS — `c19e4d1` on `fix/production-blockers` |
| GitHub push | BLOCKED — HTTP 403, account `farhod-io` lacks write permission to the repository |

Playwright covered modal X/Escape/overlay behavior, login validation and safe error handling, signup error handling, guest profile persistence, roadmap checkbox persistence, search/filter, mobile navigation, private Service Worker cache cleanup, browser console errors, and same-origin failed requests. The real-session test reads credentials only from ignored `.env.e2e`; it was skipped because no dedicated QA account was configured. The form error tests deliberately intercept failure responses and do not claim a successful real Supabase login.

## Blocked / pending

- Successful real login/signup, email confirmation, refresh/logout/account switching, and authenticated database writes require a dedicated QA account. No credentials were placed in source control.
- Production deployment, `/api/v1/health`, and production browser smoke test remain pending. The current production deployment still reports `supabase:false`; configured Production variables take effect only after a new deployment.
- Git commit and push remain pending final diff review.

No production user data was used for browser tests. The live migration preserved existing rows and did not use `DROP TABLE`, `TRUNCATE`, or destructive operations.
