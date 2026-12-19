# Release checklist — joriy holat

Local checks: 2026-12-19. Bu checklist production release approval emas.

- [x] `npm run verify` — syntax, 55 automated tests, smoke test va asset audit
- [x] `npm run test:e2e` — 8 local Chromium tests PASS; real-account test skipped
- [x] `npm audit` — 0 dependency vulnerabilities
- [x] `git diff --check`
- [x] Service Worker API cache regression testlari
- [x] Modal lifecycle regression testlari
- [x] Supabase live schema reconciliation migration va verification — [`DATABASE.md`](./DATABASE.md)
- [ ] Dedicated QA account bilan auth/session va authenticated writes
- [x] Production URL HTTP 200 va deployment Ready tekshirildi (bu browser E2E emas)
- [ ] Production browser console/network smoke — deploydan keyin
- [x] Vercel Production Supabase environment variable names set; values hidden
- [ ] Production `/api/v1/health` — current deploy `supabase:false`; deploydan keyin `supabaseConnected:true`, `databaseReady:true` bo‘lishi shart
- [ ] Manual email-confirmation va password-reset flow
- [x] Local feature branch commit `c19e4d1`
- [ ] GitHub feature branch push — BLOCKED: GitHub returned HTTP 403 for `farhod-io`
- [ ] Main branch production release — real authenticated QA PASS bo‘lmaguncha bloklangan

Release gate: real authenticated QA va production health/browser smoke PASS bo‘lmaguncha production deployment qilinmaydi.
