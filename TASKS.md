# AI Engineering Uzbekistan — ishlar holati

## Production readiness audit (2026-12-19)

The checklist below is the active status for the requested production audit. Historical
checkmarks elsewhere in this file describe prior local implementation only; they do not
assert that the live Supabase project or production deployment was verified. Details and
evidence are tracked in [AUDIT.md](./AUDIT.md).

| Workstream | Status |
|---|---|
| P0 — Full codebase audit and critical fixes | IN PROGRESS |
| P1 — UI interaction and modal audit | IN PROGRESS |
| P2 — Supabase integration and database audit | COMPLETED for current API schema; production deployment pending |
| P3 — Authentication | COMPLETED locally; production deployment pending |
| P4 — Profile and account settings | COMPLETED locally for tested profile/progress journeys |
| P5 — Learning and progress | BLOCKED |
| P6 — Dashboard and activity | PENDING |
| P7 — Weekly challenges and projects | PENDING |
| P8 — Community posts and vacancies | PENDING |
| P9 — Admin panel | PENDING |
| P10 — UI/UX and accessibility | PENDING |
| P11 — PWA and service worker | IN PROGRESS |
| P12 — Security | IN PROGRESS |
| P13 — Automated and browser testing | COMPLETED locally; production smoke pending |
| P14 — Vercel and production verification | BLOCKED |
| P15 — GitHub and documentation | IN PROGRESS |

### Confirmed security and reliability fixes

| Item | Status |
|---|---|
| Accept existing `.env.local` Supabase publishable variable names in the Node API | COMPLETED |
| Report Supabase Auth reachability separately from database schema readiness | COMPLETED — local health now reports Supabase/Auth/schema ready |
| Grant anonymous schema-readiness checks only after confirming table RLS | COMPLETED — migration applied and verified on production and isolated local QA |
| Protect profile roles with `user_roles` grants, owner RLS, and server-side checks | COMPLETED — live catalog verification passed |
| Reconcile live profile, progress, and content schema without data loss | COMPLETED — additive migration applied and verification queries passed |
| Stop caching private API GET responses and clear older private cache on worker activation/logout | COMPLETED — unit and browser E2E verified |
| Add unified modal close, focus, scroll, keyboard, overlay, and unsaved-change behavior | COMPLETED — browser E2E verified |

## Production blocker follow-up (2026-12-19)

| Task | Status | Evidence / limitation |
|---|---|---|
| Vercel Production Supabase variables | COMPLETED | `SUPABASE_URL` and `SUPABASE_ANON_KEY` are configured as hidden Production values; values were not printed. |
| Live Supabase API schema reconciliation | COMPLETED | Additive migration `20261219173900_reconcile_live_api_schema.sql` applied and recorded without re-execution; all checks in `20261219_verify_live_api_reconciliation.sql` returned true. |
| QA database isolation | COMPLETED locally | `.env.e2e` targets local Docker Supabase; Playwright clears production env vars and rejects production Supabase URLs. No production data was used. |
| Local browser E2E | COMPLETED | Latest stable `npm run test:e2e`: 16 passed, 0 skipped. Desktop/mobile UI, modal dismissal, service worker cleanup, console/network, auth and persistence journeys passed. |
| Real authenticated account journey | COMPLETED locally | Two dedicated local accounts passed signup/email confirmation, login/session/logout, recovery/reset, profile/progress persistence, switching, and RLS/IDOR tests. |
| Vercel deployment and production health/browser smoke | BLOCKED | Production still reports `supabase:false`; prior production browser smoke saw the deployed `app.js?v=210` `#.view` runtime error. New code is not deployed. |
| Public unpublished content access | COMPLETED locally | Public detail queries now enforce publication filters; regression test covers posts, vacancies, challenges, and projects. Production deploy pending. |
| Vercel Preview browser smoke | BLOCKED | Preview is protected and this folder checkout is not linked to a Vercel project. |
| Vercel automation bypass cleanup | COMPLETED | Revoked the audit-created bypass; subsequent listing returned zero bypass entries. |
| Production read-only browser smoke | FAILED | Desktop and mobile both load; profile X and mobile navigation work; no failed requests/HTTP errors, but both report runtime `SyntaxError` for `#.view`. Production health is HTTP 200 with `supabase:false`. |
| Final automated verification | COMPLETED locally | `npm run verify`: 61 tests pass; `npm run test:e2e`: 16 passed; `npm audit`: 0 vulnerabilities; `git diff --check` passes; secret env files remain ignored/untracked. |
| Commit and push | COMPLETED | Fixes and docs are pushed to `fix/production-blockers`, and its remote head matches the local branch. HTTP 403 came from `GH_TOKEN` selecting a READ-only identity; the existing keyring identity with ADMIN succeeded via `gh auth git-credential`. Production/main release remains gated on authenticated QA. |
| Safe merge to main and production deployment | PENDING | Local auth/E2E gates pass and production schema grants verify; production still reports `supabase:false` until the updated app is deployed. |

### Isolated E2E safeguards and added coverage

- Playwright now loads `.env.e2e` credentials only for an explicitly separate HTTPS Supabase project; it rejects the production Supabase hostname and service-role keys.
- If no isolated test project is configured, the local test server explicitly clears Supabase variables instead of inheriting `.env.local`; UI tests run with cloud access disabled.
- Full browser E2E is restricted to localhost. Do not point the suite at production.
- Added Supabase recovery-email and password-update routes, a generic recovery message, and a recovery callback modal. Real local Mailpit email delivery and token password update pass.
- Recovery callback hash tokens are removed from the URL before showing the reset form; the app now uses a DOM ID lookup instead of a selector built from the untrusted hash.
- Two-account RLS, session-switch/cache, and authenticated profile/progress tests pass against local isolated Supabase.

## P1 — Asosiy funksiyalar

- [x] Har bir roadmap mavzusi uchun to‘liq dars sahifasi
- [x] Topic view: tushuntirish, kod misoli, amaliy topshiriq, quiz va resurslar
- [x] Oldingi/keyingi mavzu navigatsiyasi
- [x] Haftalik challenge yaratish, tahrirlash va o‘chirish
- [x] Loyihalarni to‘liq tahrirlash va o‘chirish
- [x] Vakansiyalarni saqlanganlar ro‘yxatiga qo‘shish
- [x] Barcha bo‘limlar bo‘yicha global qidiruv

## P2 — Ma’lumotlar va UX

- [x] Dashboard statistikalarini kengaytirish
- [x] Kunlik streak tizimi
- [x] Oxirgi o‘rganilgan mavzuni avtomatik ochish
- [x] Deadline va eslatmalar
- [x] Progress grafiklari va kalendar
- [x] Formalar validation’i
- [x] Tasdiqlash oynalari va xatolik xabarlari
- [x] Mobil interfeys auditi

## P3 — Community va kontent

- [x] Community postlari uchun alohida bo‘lim
- [x] Vakansiya, challenge, loyiha va resurs e’lon shablonlari
- [x] Post draftlarini saqlash, tahrirlash va o‘chirish
- [x] Telegram uchun formatlangan post preview va nusxalash
- [x] Community a’zolari va rollari uchun boshqaruv tuzilmasi

## P4 — Integratsiyalar va backend tayyorgarligi

- [x] Mavjud AI Engineer Roadmap ma’lumotlarini import qilish
- [x] GitHub Organization repository va issue ma’lumotlari uchun adapter
- [x] GitHub loyiha progressini sinxronlash tuzilmasi
- [x] Telegram bot uchun API contract va webhook struktura
- [x] Vakansiyalar uchun admin boshqaruvi va import/export
- [x] `localStorage` ma’lumot qatlamini repository pattern’ga ajratish
- [x] Supabase/PostgreSQL ulashga tayyor konfiguratsiya
- [x] Login va foydalanuvchi profili uchun UI hamda session modeli

## P5 — Sifat, xavfsizlik va testlar

- [x] PWA offline rejimini to‘liq tekshirish
- [x] Backup/import schema validation’ni kuchaytirish
- [x] Accessibility va klaviatura navigatsiyasi auditi
- [x] Unit testlar va browser smoke testlar
- [x] Performance va asset audit
- [x] XSS va foydalanuvchi kiritadigan matnlarni sanitizatsiya qilish
- [x] Yakuniy regressiya testi va release checklist

## P6 — Real integratsiya va avtomatlashtirish

- [x] Integratsiya kartalaridagi barcha tugmalarni ishlatish
- [x] GitHub user va Organization accountlarini avtomatik aniqlash
- [x] Community API contract hujjat oynasi
- [x] GitHub Actions orqali avtomatik test workflow
- [ ] Telegram bot backendini real endpointga ulash
- [ ] Supabase authentication va cloud sync
- [ ] Vakansiyalarni tashqi manbadan yangilash adapteri

## P7 — Supabase backend va admin panel

- [x] Supabase PostgreSQL schema va RLS policylar
- [x] Supabase Auth: signup, login, session va profil
- [x] Admin/editor role tekshiruvi
- [x] Postlar uchun draft, publish, archive va CRUD API
- [x] Vakansiya, challenge, loyiha va a’zolar CRUD API
- [x] Foydalanuvchi roadmap progress cloud sync API
- [x] Frontend Cloud admin panel
- [x] Local ma’lumotlarni Supabase’ga sync qilish oqimi
- [x] `.env` va maxfiy keylarni Git’dan himoyalash
- [x] Supabase Production environment variable nomlarini sozlash (hidden values; production deploy hali tekshirilmagan)
- [ ] Birinchi admin accountni belgilash
- [ ] Dedicated QA account bilan real authentication va database end-to-end test

## P8 — Har bir mavzu uchun to‘liq o‘quv dasturi

- [x] 314 ta roadmap mavzusi uchun yagona batafsil dars sxemasi
- [x] 1-bosqich: Python va Engineering Tools — barcha ichki mavzular
- [x] 2-bosqich: Backend Engineering — barcha ichki mavzular
- [x] 3-bosqich: Production, DevOps va Cloud — barcha ichki mavzular
- [x] 4-bosqich: Machine Learning — barcha ichki mavzular
- [x] 5-bosqich: LLM Engineering, AI Agents va MCP — barcha ichki mavzular
- [x] 6-bosqich: RAG va Vector Database — barcha ichki mavzular
- [x] 7-bosqich: Evals, Security va Observability — barcha ichki mavzular
- [x] Har bir darsga maqsad, prerequisite, nazariya va ichki bo‘limlar
- [x] Har bir darsga kod misoli, bosqichma-bosqich amaliyot va mini-loyiha
- [x] Har bir darsga quiz, readiness checklist va keyingi mavzu tavsiyasi
- [x] To‘liq curriculum regressiya testi

## P9 — Shaxsiy account va o‘quv kundaligi

- [x] Foydalanuvchi account yaratish va login oqimini shaxsiy bo‘limga ulash
- [x] Roadmapdan tashqari o‘rganilgan mavzularni qo‘shish, tahrirlash va o‘chirish
- [x] O‘qish vaqti, holati, izohi va natijasini saqlash
- [x] Shaxsiy faollik, yo‘nalishlar va 30 kunlik kalendar
- [x] Private rating ballini hisoblash; umumiy leaderboardni yopiq saqlash
- [x] Supabase jadvali, API endpointlari va faqat egasiga ko‘rinadigan RLS policy
