begin;

alter table public.user_progress
  alter column completed_at drop not null;

commit;
