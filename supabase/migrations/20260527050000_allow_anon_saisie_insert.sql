-- Temporary MVP: allow saisie app (anon) to submit announcements until Auth is implemented.
-- The anon key is already public in the browser; tighten with auth in a follow-up migration.

create policy "anon_insert_announcements"
on public.announcements
for insert
to anon
with check (
  status in ('brouillon', 'soumis')
  and exists (
    select 1 from public.branches b where b.id = branch_id
  )
);

create policy "anon_insert_announcement_attachments"
on storage.objects
for insert
to anon
with check (bucket_id = 'announcement-attachments');

-- Allow admin app (anon) to read and moderate until Auth is wired
create policy "anon_select_announcements_mvp"
on public.announcements
for select
to anon
using (true);

create policy "anon_update_announcements_mvp"
on public.announcements
for update
to anon
using (true)
with check (true);
