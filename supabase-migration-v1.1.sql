-- Daymark V1.1 migration: run once in Supabase SQL Editor.
-- Adds pinning and edit timestamps to existing notes.
alter table public.notes add column if not exists pinned boolean not null default false;
alter table public.notes add column if not exists updated_at timestamptz not null default now();

create or replace function public.daymark_set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists daymark_notes_updated_at on public.notes;
create trigger daymark_notes_updated_at
before update on public.notes
for each row execute function public.daymark_set_updated_at();
