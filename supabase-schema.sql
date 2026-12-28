-- Run in Supabase SQL Editor after you create your free project.
create table if not exists public.notes (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, text text not null check (char_length(text) <= 5000), space text not null check (space in ('Personal', 'Office')), created_at timestamptz not null default now());
create table if not exists public.tasks (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, title text not null check (char_length(title) <= 100), task_time time, space text not null check (space in ('Personal', 'Office')), done boolean not null default false, created_at timestamptz not null default now());
alter table public.notes enable row level security;
alter table public.tasks enable row level security;
create policy "Own notes only" on public.notes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own tasks only" on public.tasks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
