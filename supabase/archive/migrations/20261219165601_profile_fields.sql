begin;

alter table public.profiles
  add column if not exists username text,
  add column if not exists avatar_url text,
  add column if not exists professional_level text not null default 'Boshlovchi',
  add column if not exists github_url text,
  add column if not exists telegram_url text,
  add column if not exists portfolio_url text;

create unique index if not exists profiles_username_lower_idx
  on public.profiles (lower(username))
  where username is not null;

commit;
