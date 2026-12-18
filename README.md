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
```

## Supabase backend

Backend tashqi kutubxonasiz Node.js orqali ishlaydi. Supabase ulanmaguncha sayt local-first rejimda ishlashda davom etadi.

1. Supabase Dashboard → SQL Editor ichida [`supabase/schema.sql`](./supabase/schema.sql) faylini bajaring.
2. `.env.example` faylidan `.env` yarating.
3. `SUPABASE_URL`, `SUPABASE_ANON_KEY` va serverda saqlanadigan `SUPABASE_SERVICE_ROLE_KEY` qiymatlarini kiriting.
4. Saytda account yarating.
5. SQL Editor orqali birinchi accountga admin roli bering:

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'EMAILINGIZ');
```

Keyin `npm run dev` ni qayta ishga tushiring. `Integratsiyalar → Cloud admin` orqali post, vakansiya, challenge, loyiha va community a’zolarini boshqarish mumkin.

Muhim: `SUPABASE_SERVICE_ROLE_KEY` faqat `.env` va serverda saqlanadi. Uni frontend kodi yoki GitHub repository’ga joylamang.

Backend endpointlari:

- `GET /api/v1/health`
- `POST /api/v1/auth/signup`, `POST /api/v1/auth/login`
- `GET/PATCH /api/v1/profile`
- `GET/PUT /api/v1/progress`
- `GET/POST/PATCH/DELETE /api/v1/posts`
- Xuddi shu CRUD oqimi: `vacancies`, `challenges`, `projects`, `members`

Progress, challenge va loyiha holatlari brauzerning `localStorage` xotirasida saqlanadi. Integratsiyalar bo‘limidan JSON backup olish va qayta tiklash mumkin.

Dashboard kunlik streak, 7 kunlik faollik grafigi, 28 kunlik heatmap, oxirgi dars va deadline eslatmalarini ko‘rsatadi. Mobil ko‘rinishda tezkor pastki navigatsiya ishlaydi.

Community Hub foydali resurs, vakansiya, challenge va loyiha e’lonlari uchun shablonlar, Telegram preview, draftlar hamda a’zolar rollarini boshqarishni qo‘llab-quvvatlaydi.

Integratsiya workspace mavjud roadmap snapshotini import qiladi, GitHub REST API adapteri va Telegram webhook contractini taqdim etadi. Ma’lumotlar `LocalStorageRepository` orqali boshqariladi; keyinchalik `RemoteRepository`, Supabase yoki PostgreSQL API’ga almashtirish mumkin.

Ishlar holati va keyingi bosqichlar [TASKS.md](./TASKS.md) faylida yuritiladi. Har safar birinchi tugallanmagan vazifadan davom etiladi.
