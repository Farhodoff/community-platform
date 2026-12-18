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
npm run check
```

Progress, challenge va loyiha holatlari brauzerning `localStorage` xotirasida saqlanadi. Integratsiyalar bo‘limidan JSON backup olish va qayta tiklash mumkin.

Dashboard kunlik streak, 7 kunlik faollik grafigi, 28 kunlik heatmap, oxirgi dars va deadline eslatmalarini ko‘rsatadi. Mobil ko‘rinishda tezkor pastki navigatsiya ishlaydi.

Community Hub foydali resurs, vakansiya, challenge va loyiha e’lonlari uchun shablonlar, Telegram preview, draftlar hamda a’zolar rollarini boshqarishni qo‘llab-quvvatlaydi.

Integratsiya workspace mavjud roadmap snapshotini import qiladi, GitHub REST API adapteri va Telegram webhook contractini taqdim etadi. Ma’lumotlar `LocalStorageRepository` orqali boshqariladi; keyinchalik `RemoteRepository`, Supabase yoki PostgreSQL API’ga almashtirish mumkin.

Ishlar holati va keyingi bosqichlar [TASKS.md](./TASKS.md) faylida yuritiladi. Har safar birinchi tugallanmagan vazifadan davom etiladi.
