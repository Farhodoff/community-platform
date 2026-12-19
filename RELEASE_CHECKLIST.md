# Release checklist — joriy holat

Local checks: 2026-12-19. This checklist is not production release approval.

- [x] `npm run verify` — syntax, 61 automated tests, smoke test va asset audit
- [x] `npm run test:e2e` — 16 Playwright tests PASS, 0 skipped; local isolated Supabase/Mailpit
- [x] `npm audit --audit-level=low` — 0 dependency vulnerabilities
- [x] `git diff --check`
- [x] Secret files `.env.local` and `.env.e2e` ignored and untracked
- [x] Real local signup, email confirmation, login/session/logout, recovery email and password reset
- [x] Authenticated profile and roadmap progress persistence
- [x] Two-user profile/progress RLS and IDOR isolation
- [x] Account switching, Service Worker private-cache cleanup, modal X/Escape/overlay, mobile nav
- [x] Revoke the audit-created Vercel automation bypass; subsequent listing returned zero entries
- [x] Earlier live API schema reconciliation migration and verification (not repeated)
- [x] Production health-readiness grant migration and verification
- [x] Verify hidden Production `SUPABASE_URL` and `SUPABASE_ANON_KEY` names without reading values
- [ ] Push verified release changes to `fix/production-blockers`
- [ ] Fast-forward merge the verified branch to `main` and trigger Vercel Production deployment
- [ ] Production `/api/v1/health` returns `supabase:true` and schema readiness
- [ ] Production desktop/mobile browser smoke passes without console, network, or runtime errors
- [ ] Review and verify production Supabase Auth redirect URLs
- [ ] Production release readiness approval

**Release gate: BLOCKED pending deployment.** Production health currently returns HTTP 200 with `supabase:false` because production still serves the pre-fix app. The production database migration is applied and verified; no merge or deployment has been performed yet.
