begin;

do $$
begin
  if to_regclass('public.user_roles') is null
     or not exists (
       select 1
       from information_schema.columns
       where table_schema = 'public'
         and table_name = 'user_roles'
         and column_name = 'user_id'
         and data_type = 'uuid'
     )
     or not exists (
       select 1
       from information_schema.columns
       where table_schema = 'public'
         and table_name = 'user_roles'
         and column_name = 'role'
         and data_type = 'text'
     ) then
    raise exception 'Live public.user_roles schema does not match the reviewed migration';
  end if;
end;
$$;

alter table public.user_roles enable row level security;

drop policy if exists "Users read own role" on public.user_roles;
create policy "Users read own role"
on public.user_roles
for select
to authenticated
using (auth.uid() = user_id);

revoke all privileges on table public.user_roles from public, anon, authenticated;
grant select on table public.user_roles to authenticated;

commit;
