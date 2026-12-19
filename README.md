# AI Engineering Uzbekistan

Community roadmap, haftalik challenge, loyihalar, vakansiyalar va post yordamchisini birlashtiruvchi responsive PWA.

## Ishga tushirish

```bash
cd /Users/farhod/Desktop/community/sites/ai-engineering-uzbekistan
npm run dev
```

Brauzerda `http://localhost:4173` manzilini oching.

## Tekshirish

```bash
npm run verify
npm run test:e2e
```

Playwright E2E Chromium’da modal, auth error-handling, guest profile/progress persistence,
qidiruv/filtr, mobile navigation va Service Worker cache cleanup’ni tekshiradi.
Production browser smoke test uchun `PLAYWRIGHT_BASE_URL=https://community-platform-alpha-gilt.vercel.app npm run test:e2e` buyrug‘idan foydalaning; testlar production foydalanuvchi ma’lumotlarini yozmaydi.
Real Supabase login E2E’ni ishga tushirish uchun dedicated QA account’ning `E2E_SUPABASE_EMAIL` va `E2E_SUPABASE_PASSWORD` qiymatlarini `.env.e2e` (Git ignored) ichiga qo‘ying; parolni source control yoki chatga kiritmang.

## Supabase backend

Backend tashqi kutubxonasiz Node.js orqali ishlaydi. Supabase ulanmaguncha sayt local-first rejimda ishlashda davom etadi.

`SUPABASE_URL`/`SUPABASE_ANON_KEY` yoki `.env.local` ichidagi `VITE_SUPABASE_URL`/`VITE_SUPABASE_PUBLISHABLE_KEY` nomlari qo‘llanadi. `.env.local` Git’ga qo‘shilmasligi kerak. `SUPABASE_SERVICE_ROLE_KEY` faqat serverda ishlatiladi va frontendga chiqarilmaydi.

**Mavjud production database’da `supabase/schema.sql`ni tekshirmasdan bajarmang.** 2026-12-19 kuni `20261219173900_reconcile_live_api_schema.sql` additive migration live’da bajarilib, `20261219_verify_live_api_reconciliation.sql` orqali tekshirildi. Migration mavjud qatorlarni o‘chirmaydi; tafsilot [`DATABASE.md`](./DATABASE.md) va [`AUDIT.md`](./AUDIT.md) fayllarida.

Cloud admin schema readiness tekshiruvi o‘tmaguncha bloklanadi. Live role modeli `user_roles`; ushbu checkout’dagi arxivlangan `profiles.role` migrationini mavjud bazaga qo‘llamang. Joriy production deploy eski env config bilan ishlaydi va yangi deploydan keyin qayta tekshirilishi kerak.

Health endpoint Supabase Auth ulanishi (`supabaseConnected`) va barcha joriy API jadvallari/ustunlarining schema readiness holatini (`databaseReady`) alohida tekshiradi; database tekshiruvlari `limit=0` bilan qatorlarsiz bajariladi.

Backend endpointlari:

- `GET /api/v1/health`
- `POST /api/v1/auth/signup`, `POST /api/v1/auth/login`
- `GET /api/v1/auth/me`, `PATCH /api/v1/profile`
- `GET/PUT /api/v1/progress`
- `GET/POST/PATCH/DELETE /api/v1/posts`
- Xuddi shu CRUD oqimi: `vacancies`, `challenges`, `projects`, `members`

Guest progress va bir qator demo/workspace ma’lumotlari `localStorage`da qoladi; authenticated progress/profile Cloud API orqali yuboriladi. Real account success flow va production health deploymentdan keyin alohida tasdiqlanishi kerak. Integratsiyalar bo‘limidan JSON backup olish va qayta tiklash mumkin.

Dashboard kunlik streak, 7 kunlik faollik grafigi, 28 kunlik heatmap, oxirgi dars va deadline eslatmalarini ko‘rsatadi. Mobil ko‘rinishda tezkor pastki navigatsiya ishlaydi.

Community Hub foydali resurs, vakansiya, challenge va loyiha e’lonlari uchun shablonlar, Telegram preview, draftlar hamda a’zolar rollarini boshqarishni qo‘llab-quvvatlaydi.

Integratsiya workspace mavjud roadmap snapshotini import qiladi, GitHub REST API adapteri va Telegram webhook contractini taqdim etadi. Ayrim modullar `LocalStorageRepository` orqali ishlaydi; to‘liq account-backed saqlash va external integrations hali yakunlanmagan.

Ishlar holati [TASKS.md](./TASKS.md), xavfsizlik holati [SECURITY.md](./SECURITY.md), schema holati [DATABASE.md](./DATABASE.md), test natijalari [TEST_REPORT.md](./TEST_REPORT.md), o‘zgarishlar [CHANGELOG.md](./CHANGELOG.md) va release gate’lari [RELEASE_CHECKLIST.md](./RELEASE_CHECKLIST.md) fayllarida yuritiladi.
