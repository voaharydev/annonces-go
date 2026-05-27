-- Corps : 300 → 5000
alter table public.announcements
  drop constraint if exists announcements_corps_check;

alter table public.announcements
  add constraint announcements_corps_check check (char_length(corps) <= 5000);

-- Retrait catégorie et CTA
alter table public.announcements
  drop column if exists category,
  drop column if exists cta_type;

drop type if exists public.announcement_category;
