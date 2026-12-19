begin;

alter table public.profiles
  add column if not exists track text not null default '',
  add column if not exists professional_level text not null default 'Boshlovchi',
  add column if not exists github_url text,
  add column if not exists telegram_url text,
  add column if not exists portfolio_url text;

alter table public.user_progress
  add column if not exists topic_id text;
alter table public.user_progress
  alter column lesson_id drop not null;
create unique index if not exists user_progress_user_topic_id_key
  on public.user_progress(user_id, topic_id);

alter table public.posts
  add column if not exists link text,
  add column if not exists deadline date,
  add column if not exists tags text[] not null default '{}',
  add column if not exists status text,
  add column if not exists published_at timestamptz;
update public.posts
set status = case when is_published then 'published' else 'draft' end
where status is null;
update public.posts
set published_at = created_at
where is_published and published_at is null;
alter table public.posts
  alter column status set default 'draft',
  alter column status set not null;

alter table public.vacancies
  add column if not exists track text not null default 'AI Engineering',
  add column if not exists status text;
alter table public.vacancies
  alter column apply_url drop not null;
update public.vacancies
set status = case
  when not is_active then 'closed'
  when is_published then 'published'
  else 'draft'
end
where status is null;
alter table public.vacancies
  alter column status set default 'draft',
  alter column status set not null;

alter table public.weekly_tasks
  add column if not exists status text;
update public.weekly_tasks
set status = case when is_published then 'published' else 'draft' end
where status is null;
alter table public.weekly_tasks
  alter column status set default 'draft',
  alter column status set not null;

alter table public.projects
  add column if not exists status text not null default 'idea',
  add column if not exists progress integer not null default 0;

do $$
begin
  if not exists (select 1 from pg_constraint where conrelid='public.posts'::regclass and conname='posts_status_check') then
    alter table public.posts add constraint posts_status_check check (status in ('draft','published','archived'));
  end if;
  if not exists (select 1 from pg_constraint where conrelid='public.vacancies'::regclass and conname='vacancies_status_check') then
    alter table public.vacancies add constraint vacancies_status_check check (status in ('draft','published','closed'));
  end if;
  if not exists (select 1 from pg_constraint where conrelid='public.weekly_tasks'::regclass and conname='weekly_tasks_status_check') then
    alter table public.weekly_tasks add constraint weekly_tasks_status_check check (status in ('draft','published','closed'));
  end if;
  if not exists (select 1 from pg_constraint where conrelid='public.projects'::regclass and conname='projects_status_check') then
    alter table public.projects add constraint projects_status_check check (status in ('idea','active','review','done'));
  end if;
  if not exists (select 1 from pg_constraint where conrelid='public.projects'::regclass and conname='projects_progress_check') then
    alter table public.projects add constraint projects_progress_check check (progress between 0 and 100);
  end if;
end;
$$;

create or replace function public.aeu_sync_post_status()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if new.status = 'published' then
      new.is_published := true;
    elsif new.is_published then
      new.status := 'published';
    end if;
  elsif new.status is distinct from old.status then
    new.is_published := new.status = 'published';
  elsif new.is_published is distinct from old.is_published then
    new.status := case when new.is_published then 'published' else 'draft' end;
  end if;
  if new.status = 'published' and new.published_at is null then
    new.published_at := now();
  end if;
  return new;
end;
$$;

create or replace function public.aeu_sync_vacancy_status()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if new.status = 'published' then
      new.is_published := true;
      new.is_active := true;
    elsif new.status = 'closed' then
      new.is_published := false;
      new.is_active := false;
    elsif new.is_published then
      new.status := 'published';
    end if;
  elsif new.status is distinct from old.status then
    new.is_published := new.status = 'published';
    new.is_active := new.status <> 'closed';
  elsif new.is_published is distinct from old.is_published then
    new.status := case when new.is_published then 'published' else 'draft' end;
    new.is_active := true;
  elsif new.is_active is distinct from old.is_active then
    new.status := case when not new.is_active then 'closed' when new.is_published then 'published' else 'draft' end;
    if not new.is_active then
      new.is_published := false;
    end if;
  end if;
  return new;
end;
$$;

create or replace function public.aeu_sync_weekly_task_status()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if new.status = 'published' then
      new.is_published := true;
    elsif new.is_published then
      new.status := 'published';
    end if;
  elsif new.status is distinct from old.status then
    new.is_published := new.status = 'published';
  elsif new.is_published is distinct from old.is_published then
    new.status := case when new.is_published then 'published' else 'draft' end;
  end if;
  return new;
end;
$$;

drop trigger if exists aeu_sync_post_status on public.posts;
create trigger aeu_sync_post_status
before insert or update of status, is_published on public.posts
for each row execute function public.aeu_sync_post_status();

drop trigger if exists aeu_sync_vacancy_status on public.vacancies;
create trigger aeu_sync_vacancy_status
before insert or update of status, is_published, is_active on public.vacancies
for each row execute function public.aeu_sync_vacancy_status();

drop trigger if exists aeu_sync_weekly_task_status on public.weekly_tasks;
create trigger aeu_sync_weekly_task_status
before insert or update of status, is_published on public.weekly_tasks
for each row execute function public.aeu_sync_weekly_task_status();

create table if not exists public.community_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  telegram_username text,
  role text not null default 'member' check (role in ('admin','editor','mentor','moderator','content','member')),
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
  status text not null default 'learned' check (status in ('learned','practiced','mastered')),
  notes text not null default '',
  outcome text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists user_learning_entries_user_date_idx
  on public.user_learning_entries(user_id, learned_on desc);

create or replace function public.aeu_touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists aeu_touch_community_members on public.community_members;
create trigger aeu_touch_community_members
before update on public.community_members
for each row execute function public.aeu_touch_updated_at();

drop trigger if exists aeu_touch_user_learning_entries on public.user_learning_entries;
create trigger aeu_touch_user_learning_entries
before update on public.user_learning_entries
for each row execute function public.aeu_touch_updated_at();

alter table public.community_members enable row level security;
drop policy if exists "Public read active members" on public.community_members;
create policy "Public read active members" on public.community_members
for select to anon, authenticated using (active = true);
drop policy if exists "Admins manage community members" on public.community_members;
create policy "Admins manage community members" on public.community_members
for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select on public.community_members to anon, authenticated;
grant insert, update, delete on public.community_members to authenticated;

alter table public.user_learning_entries enable row level security;
drop policy if exists "Users manage own learning entries" on public.user_learning_entries;
create policy "Users manage own learning entries" on public.user_learning_entries
for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update, delete on public.user_learning_entries to authenticated;

commit;
