select
  has_table_privilege('anon', 'public.profiles', 'select') as anon_can_check_profile_schema,
  has_table_privilege('anon', 'public.user_progress', 'select') as anon_can_check_progress_schema,
  has_table_privilege('anon', 'public.user_learning_entries', 'select') as anon_can_check_learning_schema,
  coalesce((select relrowsecurity from pg_class where oid = 'public.profiles'::regclass), false) as profiles_rls_enabled,
  coalesce((select relrowsecurity from pg_class where oid = 'public.user_progress'::regclass), false) as progress_rls_enabled,
  coalesce((select relrowsecurity from pg_class where oid = 'public.user_learning_entries'::regclass), false) as learning_rls_enabled;
