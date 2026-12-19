# Test report

Updated: 2026-12-19

## Verified

| Check | Result |
|---|---|
| `npm run verify` | PASS — syntax, 61 unit/regression tests, smoke test (25 assets / 227 IDs), and asset audit |
| `npm run test:e2e` | PASS — 16 Playwright Chromium tests, 0 skipped; local isolated Supabase and Mailpit used |
| `npm audit --audit-level=low` | PASS — 0 vulnerabilities |
| `git diff --check` | PASS |
| E2E environment isolation | PASS — local `.env.e2e` targets loopback Supabase; production credentials are not inherited and production targets are rejected |
| Real authentication | PASS locally — two accounts completed signup, email confirmation, login, session persistence, logout, recovery email, password reset, and new-password login |
| Profile and roadmap persistence | PASS locally — authenticated profile update and progress persisted across reload |
| RLS / IDOR | PASS locally — second user could not read first user's profile or roadmap progress |
| Account switching / Service Worker | PASS locally — switching identities clears private cache and uses the next account |
| Modal / mobile / browser runtime | PASS locally — X, Escape, overlay, mobile nav, same-origin request and console checks |
| Production `/api/v1/health` | PASS — HTTP 200, `supabase:true`, `supabaseConnected:true`, `databaseReady:true` |
| Production schema health grant | PASS — migration `20261219174000_grant_rls_schema_health.sql` applied; verification confirms anonymous schema-readiness grants and RLS on all three user-data tables |
| Earlier live schema reconciliation | APPLIED — data-preserving migration and verification completed previously; not rerun |
| Vercel Production environment names | PASS — `SUPABASE_URL` and `SUPABASE_ANON_KEY` exist as hidden Production values; values were not read |
| `.env.local` / `.env.e2e` | IGNORED and not tracked by Git |
| Vercel bypass cleanup | PASS — audit-created bypass was revoked; subsequent listing returned zero entries |
| Production browser smoke | PASS — desktop/mobile modal X/Escape/overlay and navigation work; Service Worker caches no API responses; zero console, network, or HTTP errors |
| Production Auth config | PARTIAL — email signup enabled and confirmation required; public settings do not expose Site URL/redirect allowlist, and no production test account was used |
| GitHub push / merge / production deploy | PASS — `f739f1944b1748a5c5369e000744d75cd3a76e58` pushed to fix branch and main; Vercel Production deployment Ready |

No mocked authentication responses or production user data were used. The E2E suite exercised local Supabase Auth and Postgres, with confirmation and recovery emails read from local Mailpit. The production database migration only added guarded `anon` SELECT grants required for zero-row schema readiness checks; it verified RLS first and did not alter existing rows. Production browser smoke was read-only.

## Blocked / pending

- Production Auth: manually verify the Supabase Site URL/redirect allowlist includes the production origin and confirm email delivery with a dedicated test account; no password should be shared.
- Production authenticated smoke: complete a signup/login/recovery journey with that account before declaring full production readiness.
- No production migration was falsely reported as applied; the earlier API reconciliation migration was not re-executed.

The local Supabase stack and `.env.e2e` are isolated from production. `.env.e2e` contains test-only credentials, is ignored, and was not committed. Current release remains blocked only on the production Auth manual verification above.
