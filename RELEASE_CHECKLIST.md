# Release checklist — joriy holat

Local checks: 2026-12-19. Bu checklist production release approval emas.

- [x] `npm run verify` — syntax, 59 automated tests, smoke test va asset audit
- [x] `npm run test:e2e` — 9 local Chromium tests PASS; 4 account-backed tests skipped
- [x] `npm audit` — 0 dependency vulnerabilities
- [x] `git diff --check`
- [x] Service Worker API cache regression testlari
- [x] Modal lifecycle regression testlari
- [x] Supabase live schema reconciliation migration va verification — [`DATABASE.md`](./DATABASE.md)
- [ ] Dedicated isolated QA Supabase project and two QA accounts; `.env.e2e` absent and local config targets production host
- [ ] Real signup/login/logout/session persistence, password recovery email/token completion, profile/progress persistence, account switch, and two-user RLS/IDOR tests
- [x] Production URL HTTP 200 va deployment Ready tekshirildi (bu browser E2E emas)
- [ ] Production browser console/network smoke PASS — current deploy has `#.view` JavaScript runtime error on desktop and mobile
- [x] Vercel Production Supabase environment variable names set; values hidden
- [ ] Production `/api/v1/health` — current deploy `supabase:false`; redeploydan keyin `supabaseConnected:true`, `databaseReady:true` bo‘lishi shart
- [ ] Revoke the still-active Vercel automation bypass secret in Project Settings → Deployment Protection
- [ ] Manual email-confirmation va real password-reset email/token flow; implementation has local contract/UI checks only
- [x] Fix branch pushed to `fix/production-blockers`
- [ ] Dedicated QA project values and two test users configured in ignored `.env.e2e`; never use production project
- [ ] Preview deployment browser test — deployment is protected and Preview has no Supabase variables
- [ ] Main branch production release — real authenticated QA PASS bo‘lmaguncha bloklangan

Release gate: isolated authenticated QA, revoked bypass secret, production `supabase:true`, and clean production browser smoke must all pass before merging or releasing. Current status: BLOCKED; production health is `supabase:false`.
