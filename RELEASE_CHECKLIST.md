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
- [x] Push `f739f1944b1748a5c5369e000744d75cd3a76e58` to `fix/production-blockers`
- [x] Fast-forward merge the verified branch to `main` and trigger Vercel Production deployment
- [x] Production `/api/v1/health` returns `supabase:true` and schema readiness
- [x] Production desktop/mobile browser smoke passes without console, network, or runtime errors
- [ ] Manually verify production Supabase Auth Site URL/redirect URLs and email delivery with a dedicated test account
- [ ] Complete production authenticated smoke journey without sharing test credentials
- [ ] Production release readiness approval

**Release gate: BLOCKED on production Auth verification.** The current deployment is healthy (`supabase:true`, schema ready), and desktop/mobile read-only smoke passes. Production Auth Site URL/redirect allowlist and real email flow still need manual verification with a dedicated test account.
