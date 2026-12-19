# Security holati

## Local koddagi o‘zgarishlar

- Profil API foydalanuvchidan `role` qabul qilmaydi; username va profile URL’lar tekshiriladi.
- Repo schema’da profil update grant’lari cheklangan va role trigger bilan himoyalangan; live database’ga qo‘llanmagan.
- Service Worker `/api/` response’larini cache qilmaydi; eski app/private cache logout va activation’da tozalanadi.
- API upstream xato tafsilotlari foydalanuvchiga chiqarilmaydi.
- API health Supabase Auth ulanishini database schema readiness’dan ajratadi.
- Public content detail endpointlari ID bo‘yicha so‘ralganda ham `is_published`/`is_active` filtrlarini qo‘llaydi.

## Ochiq xavflar va blokkerlar

- Live `user_roles` faqat `user`/`admin` rollarini qabul qiladi. RLS policy’i foydalanuvchiga faqat o‘z rolini o‘qishga ruxsat beradi; write policy yo‘q. Ortiqcha `PUBLIC`/`anon`/`authenticated` table grants olib tashlandi va katalogdan qayta tekshirildi.
- Live schema API bilan reconciled va verification query’dan o‘tdi; authenticated write/owner isolation real QA account bilan hali tekshirilmagan.
- Production auth, RLS va userlararo izolyatsiya testlari dedicated QA account yo‘qligi sabab bloklangan.
- Local browser E2E 8 testdan o‘tdi; real auth test skipped. Production deployment va production error/header/CORS tekshiruvi kutilmoqda.
- Vercel Production Supabase variables sozlangan; amaldagi deploy hali eski va `/api/v1/health` `supabase:false` qaytaradi.
- `npm audit`: 0 dependency vulnerabilities; bu live konfiguratsiya xavfsizligini isbotlamaydi.

## Security finding’lar

| ID | Severity | Holat |
|---|---|---|
| AEU-005 | High | Role escalation xavfi repo schema’da column grants/trigger bilan bartaraf etilgan; live `user_roles` grants olib tashlanib, own-role SELECT policy saqlangani tasdiqlandi. Profile/progress schema muvofiqligi alohida blocked. |
| AEU-006 | Medium | Private API response cache Service Worker’dan chiqarildi; unit va local browser testlari PASS. Production deploy kutilmoqda. |
| AEU-008 | High | Live profile/progress/content schema mismatch additive migration bilan reconcile qilindi va live verification’dan o‘tdi. |
| AEU-009 | Medium | Empty URL hash startup selector error Service Worker registration’ni to‘xtatgan; guard qo‘shildi va browser test PASS. |
| AEU-010 | Medium | Public content detail endpointlari unpublished yozuvlarni ID orqali qaytarishi mumkin edi; public publication filters endi detail query’larda ham ishlaydi, regression test qo‘shildi. Production deploy kutilmoqda. |
| AEU-011 | Medium | Protected-preview health check vaqtida Vercel CLI persistent automation bypass secret yaratdi. U source control’ga kiritilmagan; Project Settings → Deployment Protection’dan revoke qilish manual blocker bo‘lib qolmoqda. |

Kelajakdagi production migrationlarni alohida review va verification bilan qo‘llang. Secret, service-role key yoki user tokenlarini frontendga va loglarga chiqarmang.
