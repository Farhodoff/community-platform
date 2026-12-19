# Changelog

## Unreleased — 2026-12-19

- Node API `.env.local` va Supabase publishable variable nomlarini qo‘llaydi; Auth connectivity va database schema readiness alohida tekshiriladi.
- Profil API role maydonini qabul qilmaydi, profil URL/username qiymatlarini tekshiradi va upstream xatolarini xavfsiz o‘zbekcha javobga aylantiradi.
- Modal lifecycle markazlashtirildi: close, Escape, overlay, focus/scroll boshqaruvi va unsaved-change ogohlantirishi.
- Service Worker `/api/` so‘rovlarini cache qilmaydi, eski `aeu-*` cache’larni hamda logout paytidagi private cache’ni tozalaydi.
- Profile/progress schema uchun non-destructive migration fayllari va API/modal/Service Worker regressiya testlari qo‘shildi.
- Live Supabase schema mismatch aniqlangani sabab cloud admin health check muvaffaqiyatsiz schema holatida loginni bloklaydi.

Database migrationlar bajarilmadi; live RLS, browser E2E, Vercel deployment, commit va push bajarilmadi.
