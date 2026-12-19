-- LOCAL QA ONLY. Apply to the local Supabase database, never to a hosted project.
-- This creates an empty API-compatible schema for isolated auth and RLS tests.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  username text,
  avatar_url text,
  bio text not null default '',
  track text not null default '',
  professional_level text not null default 'Boshlovchi',
  github_url text,
  telegram_url text,
  portfolio_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists profiles_username_lower_idx
  on public.profiles (lower(username)) where username is not null;

create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('admin', 'editor', 'mentor', 'member')),
  created_at timestamptz not null default now()
);

create table if not exists public.user_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id uuid,
  topic_id text not null,
  status text not null default 'not_started' check (status in ('not_started', 'in_progress', 'completed')),
  progress integer not null default 0 check (progress between 0 and 100),
  started_at timestamptz,
  completed_at timestamptz,
  unique (user_id, topic_id)
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references public.profiles(id) on delete set null,
  title text not null,
  content text not null default '',
  category text not null default 'resource',
  link text,
  deadline date,
  tags text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  is_published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.vacancies (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  company text not null,
  description text not null default '',
  location text not null default 'Uzbekistan',
  work_type text not null default 'Remote',
  experience_level text not null default 'Junior',
  track text not null default 'AI Engineering',
  tech_stack text[] not null default '{}',
  apply_url text,
  status text not null default 'draft' check (status in ('draft', 'published', 'closed')),
  is_active boolean not null default true,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.weekly_tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  starts_at date,
  deadline date,
  difficulty text not null default 'beginner',
  status text not null default 'draft' check (status in ('draft', 'published', 'closed')),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text not null default '',
  tech_stack text[] not null default '{}',
  github_url text,
  status text not null default 'idea' check (status in ('idea', 'active', 'review', 'done')),
  progress integer not null default 0 check (progress between 0 and 100),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.community_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  telegram_username text,
  role text not null default 'member',
  track text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_learning_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  category text not null default 'Boshqa',
  learned_on date not null default current_date,
  duration_minutes integer not null default 1 check (duration_minutes between 1 and 1440),
  status text not null default 'learned' check (status in ('learned', 'practiced', 'mastered')),
  notes text not null default '',
  outcome text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.aeu_local_is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role in ('admin', 'editor')
  );
$$;

create or replace function public.aeu_local_touch_updated_at()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.aeu_local_handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''))
  on conflict (id) do nothing;
  insert into public.user_roles (user_id, role)
  values (new.id, 'member')
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists aeu_local_auth_user_created on auth.users;
create trigger aeu_local_auth_user_created
after insert on auth.users
for each row execute function public.aeu_local_handle_new_user();

do $$
declare table_name text;
begin
  foreach table_name in array array[
    'profiles', 'posts', 'vacancies', 'weekly_tasks', 'projects',
    'community_members', 'user_learning_entries'
  ] loop
    execute format('drop trigger if exists aeu_local_touch_updated_at on public.%I', table_name);
    execute format(
      'create trigger aeu_local_touch_updated_at before update on public.%I for each row execute function public.aeu_local_touch_updated_at()',
      table_name
    );
  end loop;
end;
$$;

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.user_progress enable row level security;
alter table public.posts enable row level security;
alter table public.vacancies enable row level security;
alter table public.weekly_tasks enable row level security;
alter table public.projects enable row level security;
alter table public.community_members enable row level security;
alter table public.user_learning_entries enable row level security;

drop policy if exists "aeu local profile read" on public.profiles;
create policy "aeu local profile read" on public.profiles
  for select to authenticated using (id = auth.uid() or public.aeu_local_is_admin());
drop policy if exists "aeu local profile update" on public.profiles;
create policy "aeu local profile update" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
drop policy if exists "aeu local role read" on public.user_roles;
create policy "aeu local role read" on public.user_roles
  for select to authenticated using (user_id = auth.uid());
drop policy if exists "aeu local progress owner" on public.user_progress;
create policy "aeu local progress owner" on public.user_progress
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "aeu local posts public read" on public.posts;
create policy "aeu local posts public read" on public.posts
  for select using (is_published or public.aeu_local_is_admin());
drop policy if exists "aeu local posts admin" on public.posts;
create policy "aeu local posts admin" on public.posts
  for all to authenticated using (public.aeu_local_is_admin()) with check (public.aeu_local_is_admin());
drop policy if exists "aeu local vacancies public read" on public.vacancies;
create policy "aeu local vacancies public read" on public.vacancies
  for select using (is_published and is_active or public.aeu_local_is_admin());
drop policy if exists "aeu local vacancies admin" on public.vacancies;
create policy "aeu local vacancies admin" on public.vacancies
  for all to authenticated using (public.aeu_local_is_admin()) with check (public.aeu_local_is_admin());
drop policy if exists "aeu local weekly tasks public read" on public.weekly_tasks;
create policy "aeu local weekly tasks public read" on public.weekly_tasks
  for select using (is_published or public.aeu_local_is_admin());
drop policy if exists "aeu local weekly tasks admin" on public.weekly_tasks;
create policy "aeu local weekly tasks admin" on public.weekly_tasks
  for all to authenticated using (public.aeu_local_is_admin()) with check (public.aeu_local_is_admin());
drop policy if exists "aeu local projects public read" on public.projects;
create policy "aeu local projects public read" on public.projects
  for select using (is_published or public.aeu_local_is_admin());
drop policy if exists "aeu local projects admin" on public.projects;
create policy "aeu local projects admin" on public.projects
  for all to authenticated using (public.aeu_local_is_admin()) with check (public.aeu_local_is_admin());
drop policy if exists "aeu local members public read" on public.community_members;
create policy "aeu local members public read" on public.community_members
  for select using (active or public.aeu_local_is_admin());
drop policy if exists "aeu local members admin" on public.community_members;
create policy "aeu local members admin" on public.community_members
  for all to authenticated using (public.aeu_local_is_admin()) with check (public.aeu_local_is_admin());
drop policy if exists "aeu local learning owner" on public.user_learning_entries;
create policy "aeu local learning owner" on public.user_learning_entries
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

grant usage on schema public to anon, authenticated;
grant select on public.posts, public.vacancies, public.weekly_tasks, public.projects, public.community_members to anon, authenticated;
grant select on public.profiles, public.user_progress, public.user_learning_entries to anon;
grant select on public.profiles to authenticated;
grant update (full_name, username, avatar_url, bio, track, professional_level, github_url, telegram_url, portfolio_url)
  on public.profiles to authenticated;
grant select on public.user_roles to authenticated;
grant select, insert, update, delete on public.user_progress, public.user_learning_entries to authenticated;
grant insert, update, delete on public.posts, public.vacancies, public.weekly_tasks, public.projects, public.community_members to authenticated;
grant all on all tables in schema public to service_role;
