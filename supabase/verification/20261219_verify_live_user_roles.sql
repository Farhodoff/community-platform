select
  not (
    has_table_privilege('anon', 'public.user_roles', 'select')
    or has_table_privilege('anon', 'public.user_roles', 'insert')
    or has_table_privilege('anon', 'public.user_roles', 'update')
    or has_table_privilege('anon', 'public.user_roles', 'delete')
  ) as anon_has_no_table_access,
  has_table_privilege('authenticated', 'public.user_roles', 'select') as authenticated_can_read_roles,
  not (
    has_table_privilege('authenticated', 'public.user_roles', 'insert')
    or has_table_privilege('authenticated', 'public.user_roles', 'update')
    or has_table_privilege('authenticated', 'public.user_roles', 'delete')
  ) as authenticated_cannot_write_roles,
  exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'user_roles'
      and policyname = 'Users read own role'
      and cmd = 'SELECT'
      and roles @> array['authenticated']::name[]
      and qual = '(auth.uid() = user_id)'
  ) as own_role_select_policy_exists;
