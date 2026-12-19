select
  to_regclass('public.community_members') is not null as community_members_exists,
  to_regclass('public.user_learning_entries') is not null as user_learning_entries_exists,
  exists (
    select 1 from information_schema.columns
    where table_schema='public' and table_name='profiles' and column_name='professional_level'
  ) as profile_fields_added,
  exists (
    select 1 from information_schema.columns
    where table_schema='public' and table_name='user_progress' and column_name='topic_id'
  ) as topic_progress_column_exists,
  exists (
    select 1 from pg_indexes
    where schemaname='public' and tablename='user_progress' and indexname='user_progress_user_topic_id_key'
  ) as topic_progress_unique_index_exists,
  exists (
    select 1 from pg_constraint
    where conrelid='public.posts'::regclass and conname='posts_status_check'
  ) as post_status_constraint_exists,
  exists (
    select 1 from pg_constraint
    where conrelid='public.vacancies'::regclass and conname='vacancies_status_check'
  ) as vacancy_status_constraint_exists,
  exists (
    select 1 from pg_constraint
    where conrelid='public.weekly_tasks'::regclass and conname='weekly_tasks_status_check'
  ) as weekly_task_status_constraint_exists,
  exists (
    select 1 from pg_constraint
    where conrelid='public.projects'::regclass and conname='projects_progress_check'
  ) as project_progress_constraint_exists,
  coalesce((select relrowsecurity from pg_class where oid='public.community_members'::regclass), false)
    as community_members_rls_enabled,
  coalesce((select relrowsecurity from pg_class where oid='public.user_learning_entries'::regclass), false)
    as user_learning_entries_rls_enabled;
