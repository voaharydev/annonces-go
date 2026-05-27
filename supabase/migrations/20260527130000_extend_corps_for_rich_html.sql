-- Rich HTML can exceed plain-text length; allow headroom while UI still limits text to 5000
alter table public.announcements
  drop constraint if exists announcements_corps_check;

alter table public.announcements
  add constraint announcements_corps_check check (char_length(corps) <= 15000);
