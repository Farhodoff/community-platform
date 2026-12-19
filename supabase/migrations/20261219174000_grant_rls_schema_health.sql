begin;

do $$
declare table_name text;
begin
  foreach table_name in array array['profiles', 'user_progress', 'user_learning_entries'] loop
    if to_regclass(format('public.%I', table_name)) is null
       or not exists (
         select 1
         from pg_class c
         join pg_namespace n on n.oid = c.relnamespace
         where n.nspname = 'public'
           and c.relname = table_name
           and c.relrowsecurity
       ) then
      raise exception 'RLS must be enabled on public.% before granting schema health-check access', table_name;
    end if;
  end loop;
end;
$$;

grant select on table public.profiles, public.user_progress, public.user_learning_entries to anon;

commit;
