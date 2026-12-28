-- Daymark V2: Notion-style pages and workspace tasks
create extension if not exists pgcrypto;

create table if not exists public.daymark_pages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Untitled',
  subtitle text not null default '',
  space text not null default 'Personal' check (space in ('Personal','Office')),
  parent_id uuid null references public.daymark_pages(id) on delete cascade,
  content text not null default '',
  favorite boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists daymark_pages_user_updated_idx on public.daymark_pages(user_id, updated_at desc);
create index if not exists daymark_pages_parent_idx on public.daymark_pages(parent_id);

create table if not exists public.daymark_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  space text not null default 'Personal' check (space in ('Personal','Office')),
  due_date date null,
  done boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists daymark_tasks_user_created_idx on public.daymark_tasks(user_id, created_at desc);

alter table public.daymark_pages enable row level security;
alter table public.daymark_tasks enable row level security;

drop policy if exists "Users manage own Daymark pages" on public.daymark_pages;
create policy "Users manage own Daymark pages" on public.daymark_pages
for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users manage own Daymark tasks" on public.daymark_tasks;
create policy "Users manage own Daymark tasks" on public.daymark_tasks
for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.daymark_pages, public.daymark_tasks to authenticated;
