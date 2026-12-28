-- Run this once in Supabase SQL Editor after supabase-schema.sql.
-- RLS still ensures each signed-in person can access only their own data.
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.notes to authenticated;
grant select, insert, update, delete on public.tasks to authenticated;
