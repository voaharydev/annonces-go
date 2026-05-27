-- Rename announcement text fields to business names
alter table public.announcements
  drop constraint if exists announcements_title_check,
  drop constraint if exists announcements_content_check;

alter table public.announcements
  rename column title to sujet;

alter table public.announcements
  rename column content to corps;

alter table public.announcements
  add column if not exists verset text;

alter table public.announcements
  add constraint announcements_sujet_check check (char_length(sujet) <= 60),
  add constraint announcements_corps_check check (char_length(corps) <= 300),
  add constraint announcements_verset_check check (verset is null or char_length(verset) <= 120);

alter table public.announcements
  alter column category drop not null;
