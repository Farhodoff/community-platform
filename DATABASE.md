# Database schema va migration holati

Updated: 2026-12-19

## Live schema reconciliation

Pre-migration Supabase catalog tekshiruvi API bilan schema ziddiyatlarini ko‘rsatdi: `profiles`da `full_name` ishlatilgan; `user_progress`da `lesson_id/status`; content jadvallarida `content`, `title`, `work_type`, `tech_stack`, `is_published` kabi live nomlar bor edi. `user_roles` alohida jadvalda edi. Eski mavjud jadvallar uchun `CREATE TABLE IF NOT EXISTS` yetarli emas.

`supabase/migrations/20261219173900_reconcile_live_api_schema.sql` live bazaga bir marta qo‘llandi. SQL qayta bajarilmadi; bajarilgan versiya CLI migration ledger’iga `migration repair` orqali qayd etildi. `supabase/verification/20261219_verify_live_api_reconciliation.sql` barcha natijaviy ustun, index, constraint, jadval va RLS tekshiruvlarini `true` deb qaytardi.

| Jadval | Moslashtirish |
|---|---|
| `profiles` | `track`, `professional_level`, GitHub/Telegram/portfolio maydonlari qo‘shildi; mavjud `full_name` saqlanadi va API `name` bilan map qiladi. |
| `user_progress` | `topic_id` va `(user_id, topic_id)` unique index qo‘shildi; legacy `lesson_id` nullable qilindi. Eski qatorlar o‘chirilmagan va ularning `topic_id` qiymati avtomatik taxmin qilinmagan. `completed_at` allaqachon nullable ekani read-only tekshirildi. |
| `posts` | API alias maydonlari, status check va `is_published`/`status` mosligini saqlovchi trigger qo‘shildi; mavjud postlar draft/published holatiga ko‘chirildi. |
| `vacancies` | `track` va status qo‘shildi, `apply_url` nullable qilindi; mavjud `is_active`/`is_published` qiymatlari statusga ko‘chirildi va trigger bilan sinxronlanadi. |
| `weekly_tasks` | Status qo‘shildi, mavjud `is_published` qiymatlari saqlandi va trigger bilan sinxronlanadi. API `challenges` nomini `weekly_tasks`ga map qiladi. |
| `projects` | API uchun status/progress qo‘shildi; title/stack/GitHub maydonlari API adapterida live nomlariga map qilinadi. |
| `community_members` | Jadval additive yaratildi; active public-read va admin-only management RLS policy’lari yoqildi. |
| `user_learning_entries` | Jadval, user/date index, updated-at trigger va egasiga tegishli RLS policy additive yaratildi. |

Migration mavjud jadvallarni yoki qatorlarni o‘chirmaydi; `DROP TABLE` va `TRUNCATE` ishlatilmagan. Eski `user_progress` lesson-only yozuvlari topic progressga avtomatik ko‘chirilmagan: ularni aniq roadmap mappingisiz bog‘lash mumkin emas.

## Migration history

Live migration ledger’ida `20261219171000_harden_live_user_roles` va `20261219173900_reconcile_live_api_schema` `applied` sifatida qayd etilgan. Ledger tekshiruvi migration SQL’larini qayta bajarmadi.

- `supabase/migrations/20261219171000_harden_live_user_roles.sql` — live `user_roles` uchun authenticated own-role SELECT’ni saqlaydi va public/anon/authenticated write grantlarini bekor qiladi.
- `supabase/migrations/20261219173900_reconcile_live_api_schema.sql` — live API schema reconciliation; yuqorida qayd etilgan.
- `supabase/archive/migrations/` — avvalgi `profiles.role` va schema-specific migration draftlari. Live schema `user_roles`dan foydalangani yoki kerakli holat allaqachon mavjudligi uchun ular active migration queue’dan chiqarildi; ko‘r-ko‘rona qo‘llamang.

`supabase/schema.sql`ni mavjud production bazada ko‘r-ko‘rona ishlatmang. Keyingi migrationni qo‘llashdan avval avvalgi schema va migration history’ni tekshiring.

## Security verification

- `user_roles`da authenticated user faqat o‘z role’ini SELECT qiladi; anon/authenticated DML grant yo‘qligi live catalog’da qayta tekshirildi.
- `user_learning_entries` RLS-enabled va policy `auth.uid() = user_id` bilan cheklangan.
- `community_members` RLS-enabled; active public read, admin-only writes.
- `profiles`, `user_progress`, `posts`, `vacancies`, `projects`, `weekly_tasks` avvalgi own-user/admin/published policy’larini saqlaydi; migration ulardagi ma’lumotlarni tozalamaydi.

## Deployment holati

Production Vercel’da `SUPABASE_URL` va `SUPABASE_ANON_KEY` hidden Production values sifatida mavjud. Hozirgi production deployment bu qiymatlardan oldingi bo‘lgani uchun `/api/v1/health` hali `supabase:false` qaytaradi; yangi deploydan keyin `supabaseConnected:true` va `databaseReady:true` tasdiqlanishi shart.
