-- Allow listing branches in the creation form (anon + authenticated, read-only)
create policy "read_branches_for_form"
on public.branches
for select
to anon, authenticated
using (true);
