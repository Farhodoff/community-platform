-- AI Engineering Uzbekistan: Supabase schema, trigger va RLS policylar.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '', role text not null default 'member' check (role in ('admin','editor','mentor','member')),
  username text, avatar_url text, professional_level text not null default 'Boshlovchi',
  github_url text, telegram_url text, portfolio_url text,
  track text not null default '', bio text not null default '', created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create unique index if not exists profiles_username_lower_idx on public.profiles(lower(username)) where username is not null;
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(), author_id uuid references public.profiles(id) on delete set null,
  type text not null default 'resource', title text not null, body text not null, link text, deadline date, tags text[] not null default '{}',
  status text not null default 'draft' check(status in ('draft','published','archived')), published_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.vacancies (
  id uuid primary key default gen_random_uuid(), author_id uuid references public.profiles(id) on delete set null,
  company text not null, role text not null, track text not null default 'AI Engineering', level text not null default 'Junior', mode text not null default 'Remote', location text not null default 'Uzbekistan', stack text[] not null default '{}', apply_url text, description text not null default '',
  status text not null default 'draft' check(status in ('draft','published','closed')), created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.challenges (
  id uuid primary key default gen_random_uuid(), author_id uuid references public.profiles(id) on delete set null,
  title text not null, description text not null default '', starts_at date, ends_at date, difficulty text not null default 'beginner',
  status text not null default 'draft' check(status in ('draft','published','closed')), created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(), author_id uuid references public.profiles(id) on delete set null,
  name text not null, description text not null default '', stack text[] not null default '{}', repository_url text,
  status text not null default 'idea' check(status in ('idea','active','review','done')), progress int not null default 0 check(progress between 0 and 100), created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.community_members (
  id uuid primary key default gen_random_uuid(), author_id uuid references public.profiles(id) on delete set null,
  name text not null, telegram_username text, role text not null default 'member', track text not null default '', active boolean not null default true, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.user_progress (
  user_id uuid not null references public.profiles(id) on delete cascade, topic_id text not null, completed boolean not null default true,
  completed_at timestamptz default now(), primary key(user_id,topic_id)
);
create table if not exists public.user_learning_entries (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null, category text not null default 'Boshqa', learned_on date not null default current_date,
  duration_minutes int not null default 1 check(duration_minutes between 1 and 1440),
  status text not null default 'learned' check(status in ('learned','practiced','mastered')),
  notes text not null default '', outcome text not null default '', created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean language sql stable security definer set search_path=public as $$
  select exists(select 1 from public.profiles where id=auth.uid() and role in ('admin','editor'));
$$;
create or replace function public.prevent_profile_role_escalation() returns trigger language plpgsql security definer set search_path=public,pg_temp as $$
begin
  if new.role is distinct from old.role and auth.uid() is not null and not public.is_admin() then
    raise exception 'Faqat admin foydalanuvchi rolini o‘zgartirishi mumkin' using errcode='42501';
  end if;
  return new;
end; $$;
create or replace function public.touch_updated_at() returns trigger language plpgsql as $$ begin new.updated_at=now();return new;end; $$;
do $$ declare t text; begin foreach t in array array['profiles','posts','vacancies','challenges','projects','community_members','user_learning_entries'] loop execute format('drop trigger if exists touch_%I on public.%I',t,t);execute format('create trigger touch_%I before update on public.%I for each row execute function public.touch_updated_at()',t,t);end loop;end $$;
drop trigger if exists protect_profile_role on public.profiles;
create trigger protect_profile_role before update of role on public.profiles for each row execute function public.prevent_profile_role_escalation();
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin insert into public.profiles(id,name) values(new.id,coalesce(new.raw_user_meta_data->>'name','')) on conflict do nothing;return new;end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;alter table public.posts enable row level security;alter table public.vacancies enable row level security;alter table public.challenges enable row level security;alter table public.projects enable row level security;alter table public.community_members enable row level security;alter table public.user_progress enable row level security;alter table public.user_learning_entries enable row level security;
create policy "profiles own read" on public.profiles for select using(id=auth.uid() or public.is_admin());
drop policy if exists "profiles own update" on public.profiles;
create policy "profiles own update" on public.profiles for update using(id=auth.uid()) with check(id=auth.uid());
revoke update on table public.profiles from public, anon, authenticated;
grant update(name,track,bio) on table public.profiles to authenticated;
create policy "published posts read" on public.posts for select using(status='published' or public.is_admin());
create policy "published vacancies read" on public.vacancies for select using(status='published' or public.is_admin());
create policy "published challenges read" on public.challenges for select using(status='published' or public.is_admin());
create policy "projects read" on public.projects for select using(true);
create policy "members read" on public.community_members for select using(active=true or public.is_admin());
create policy "admin posts" on public.posts for all using(public.is_admin()) with check(public.is_admin());
create policy "admin vacancies" on public.vacancies for all using(public.is_admin()) with check(public.is_admin());
create policy "admin challenges" on public.challenges for all using(public.is_admin()) with check(public.is_admin());
create policy "admin projects" on public.projects for all using(public.is_admin()) with check(public.is_admin());
create policy "admin members" on public.community_members for all using(public.is_admin()) with check(public.is_admin());
create policy "own progress" on public.user_progress for all using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy "own learning entries" on public.user_learning_entries for all using(user_id=auth.uid()) with check(user_id=auth.uid());

-- Birinchi adminni Auth user yaratilgach SQL Editor orqali belgilang:
-- update public.profiles set role='admin' where id=(select id from auth.users where email='EMAILINGIZ');
