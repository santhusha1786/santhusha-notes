-- Santhusha Notes V3: tags, file attachments, storage and per-user access.
alter table public.daymark_pages add column if not exists tags text[] not null default '{}';

create table if not exists public.santhusha_note_attachments (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  page_id uuid not null references public.daymark_pages(id) on delete cascade,
  space text not null check (space in ('Personal','Office')),
  name text not null,
  size bigint not null default 0,
  mime_type text not null default 'application/octet-stream',
  storage_path text not null unique,
  created_at timestamptz not null default now()
);
create index if not exists santhusha_attachments_page_idx on public.santhusha_note_attachments(page_id);
alter table public.santhusha_note_attachments enable row level security;
drop policy if exists "Users manage own Santhusha attachments" on public.santhusha_note_attachments;
create policy "Users manage own Santhusha attachments" on public.santhusha_note_attachments
for all to authenticated using (auth.uid()=user_id) with check (auth.uid()=user_id);
grant select,insert,update,delete on public.santhusha_note_attachments to authenticated;

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('santhusha-note-files','santhusha-note-files',false,52428800,null)
on conflict (id) do update set public=false, file_size_limit=52428800, allowed_mime_types=null;

drop policy if exists "Users upload own Santhusha files" on storage.objects;
create policy "Users upload own Santhusha files" on storage.objects
for insert to authenticated with check (
  bucket_id='santhusha-note-files' and (storage.foldername(name))[1]=auth.uid()::text
);
drop policy if exists "Users read own Santhusha files" on storage.objects;
create policy "Users read own Santhusha files" on storage.objects
for select to authenticated using (
  bucket_id='santhusha-note-files' and (storage.foldername(name))[1]=auth.uid()::text
);
drop policy if exists "Users delete own Santhusha files" on storage.objects;
create policy "Users delete own Santhusha files" on storage.objects
for delete to authenticated using (
  bucket_id='santhusha-note-files' and (storage.foldername(name))[1]=auth.uid()::text
);
