begin;

create or replace function public.prevent_profile_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.role is distinct from old.role
     and auth.uid() is not null
     and not public.is_admin() then
    raise exception 'Faqat admin foydalanuvchi rolini o‘zgartirishi mumkin'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists protect_profile_role on public.profiles;
create trigger protect_profile_role
before update of role on public.profiles
for each row execute function public.prevent_profile_role_escalation();

drop policy if exists "profiles own update" on public.profiles;
create policy "profiles own update"
on public.profiles
for update
using (id = auth.uid())
with check (id = auth.uid());

revoke update on table public.profiles from public, anon, authenticated;
grant update (name, track, bio, username, avatar_url, professional_level, github_url, telegram_url, portfolio_url) on table public.profiles to authenticated;

commit;
