-- Enums
create type public.announcement_category as enum (
  'Culte',
  'Jeunesse',
  'Événement',
  'Entraide',
  'Vie de l''église'
);

create type public.announcement_status as enum (
  'brouillon',
  'soumis',
  'approuvé',
  'rejeté'
);

create type public.user_role as enum (
  'branch_admin',
  'super_admin'
);

-- Shared timestamp trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- Tables
create table public.branches (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) > 0),
  created_at timestamptz not null default timezone('utc', now())
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  branch_id uuid references public.branches(id) on delete set null,
  role public.user_role not null default 'branch_admin',
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid not null references public.branches(id) on delete restrict,
  target_sunday date not null,
  category public.announcement_category not null,
  title text not null check (char_length(title) <= 60),
  content text not null check (char_length(content) <= 300),
  event_date timestamptz,
  location text,
  cta_type text,
  file_url text,
  status public.announcement_status not null default 'brouillon',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index announcements_branch_idx on public.announcements (branch_id);
create index announcements_target_sunday_idx on public.announcements (target_sunday);
create index announcements_status_idx on public.announcements (status);

create trigger trg_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger trg_announcements_updated_at
before update on public.announcements
for each row execute function public.set_updated_at();

-- RLS
alter table public.branches enable row level security;
alter table public.profiles enable row level security;
alter table public.announcements enable row level security;

-- Branches policies
create policy "super_admin_manage_branches"
on public.branches
for all
to authenticated
using (
  exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role = 'super_admin'
  )
)
with check (
  exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role = 'super_admin'
  )
);

create policy "branch_admin_read_own_branch"
on public.branches
for select
to authenticated
using (
  exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role = 'branch_admin' and p.branch_id = branches.id
  )
);

-- Profiles policies
create policy "users_read_own_profile"
on public.profiles
for select
to authenticated
using (
  id = auth.uid()
  or exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role = 'super_admin'
  )
);

create policy "users_update_own_profile_non_role"
on public.profiles
for update
to authenticated
using (id = auth.uid())
with check (
  id = auth.uid()
  and role = (select role from public.profiles current_profile where current_profile.id = auth.uid())
);

create policy "super_admin_insert_profiles"
on public.profiles
for insert
to authenticated
with check (
  exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role = 'super_admin'
  )
);

create policy "super_admin_manage_profiles"
on public.profiles
for delete
to authenticated
using (
  exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role = 'super_admin'
  )
);

-- Announcements policies
create policy "branch_admin_read_own_announcements"
on public.announcements
for select
to authenticated
using (
  branch_id = (select p.branch_id from public.profiles p where p.id = auth.uid())
  and exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role = 'branch_admin'
  )
);

create policy "branch_admin_insert_own_announcements"
on public.announcements
for insert
to authenticated
with check (
  branch_id = (select p.branch_id from public.profiles p where p.id = auth.uid())
  and status in ('brouillon', 'soumis')
  and exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role = 'branch_admin'
  )
);

create policy "branch_admin_update_own_announcements"
on public.announcements
for update
to authenticated
using (
  branch_id = (select p.branch_id from public.profiles p where p.id = auth.uid())
  and exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role = 'branch_admin'
  )
)
with check (
  branch_id = (select p.branch_id from public.profiles p where p.id = auth.uid())
  and status in ('brouillon', 'soumis')
);

create policy "super_admin_read_all_announcements"
on public.announcements
for select
to authenticated
using (
  exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role = 'super_admin'
  )
);

create policy "super_admin_update_all_announcements"
on public.announcements
for update
to authenticated
using (
  exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role = 'super_admin'
  )
)
with check (
  exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role = 'super_admin'
  )
);

-- Storage bucket and policies
insert into storage.buckets (id, name, public)
values ('announcement-attachments', 'announcement-attachments', true)
on conflict (id) do update set public = excluded.public;

create policy "public_read_announcement_attachments"
on storage.objects
for select
to public
using (bucket_id = 'announcement-attachments');

create policy "admins_insert_announcement_attachments"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'announcement-attachments'
  and exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role in ('branch_admin', 'super_admin')
  )
);

create policy "admins_update_announcement_attachments"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'announcement-attachments'
  and exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role in ('branch_admin', 'super_admin')
  )
)
with check (
  bucket_id = 'announcement-attachments'
  and exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role in ('branch_admin', 'super_admin')
  )
);

create policy "admins_delete_announcement_attachments"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'announcement-attachments'
  and exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role in ('branch_admin', 'super_admin')
  )
);
