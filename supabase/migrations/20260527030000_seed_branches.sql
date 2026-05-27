-- Seed branches (idempotent)
insert into public.branches (name)
select v.name
from (
  values
    ('Sekoly Alahady'),
    ('AFF'),
    ('Dorkasy'),
    ('STK'),
    ('SLK'),
    ('SAMPATI'),
    ('FDL'),
    ('SAFIF'),
    ('FIMPIZ'),
    ('Miako Fiderana'),
    ('Vaomiera Hazakazaka Masina'),
    ('Vaomiera Sosialy'),
    ('Vaomiera Teknika'),
    ('Vaomiera ny Serasera'),
    ('Vaomiera ny Fananana'),
    ('Vaomiera ny Vola')
) as v(name)
where not exists (
  select 1 from public.branches b where b.name = v.name
);
