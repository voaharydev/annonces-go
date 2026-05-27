-- Données de démo pour le tableau de bord admin (idempotent via préfixe sujet)
-- Réexécution sûre : n'insère pas si des annonces [Démo] existent déjà.

with branch_ids as (
  select
    (select id from public.branches where name = 'AFF' limit 1) as aff,
    (select id from public.branches where name = 'Dorkasy' limit 1) as dorkasy,
    (select id from public.branches where name = 'Sekoly Alahady' limit 1) as sekoly,
    (select id from public.branches where name = 'STK' limit 1) as stk,
    (select id from public.branches where name = 'Miako Fiderana' limit 1) as miako
),
sundays as (
  select
    case
      when extract(dow from current_date) = 0 then current_date
      else current_date + (7 - extract(dow from current_date))::int
    end as this_sunday,
    case
      when extract(dow from current_date) = 0 then current_date + 7
      else current_date + (7 - extract(dow from current_date))::int + 7
    end as next_sunday
)
insert into public.announcements (
  branch_id,
  target_sunday,
  sujet,
  verset,
  corps,
  event_date,
  location,
  file_url,
  status
)
select
  v.branch_id,
  v.target_sunday,
  v.sujet,
  v.verset,
  v.corps,
  v.event_date,
  v.location,
  null,
  v.status::public.announcement_status
from branch_ids b
cross join sundays s
cross join lateral (
  values
    (
      b.aff,
      s.this_sunday,
      '[Démo] Culte dominical AFF',
      'Hébreux 10:25',
      '<p>Rejoignez-nous pour le <strong>culte dominical</strong> de la branche AFF.</p><ul><li>Accueil à 9h30</li><li>Culte à 10h00</li><li>Partage fraternel après le culte</li></ul>',
      (s.this_sunday::timestamptz + time '10:00'),
      'Salle principale, Andoharanofotsy',
      'approuvé'
    ),
    (
      b.dorkasy,
      s.this_sunday,
      '[Démo] Réunion de prière Dorkasy',
      'Matthieu 18:20',
      '<p>Soirée de prière ouverte à tous les membres de <em>Dorkasy</em>.</p><p>Merci de confirmer votre présence auprès du responsable de branche.</p>',
      (s.this_sunday::timestamptz + time '18:30'),
      'Chapelle Dorkasy',
      'soumis'
    ),
    (
      b.sekoly,
      s.this_sunday,
      '[Démo] Rentrée Sekoly Alahady',
      null,
      '<p>Annonce de la <strong>rentrée des classes du dimanche</strong> pour tous les groupes d''âge.</p><p>Parents : merci d''arriver 15 minutes avant le début.</p>',
      (s.this_sunday::timestamptz + time '08:30'),
      'Bâtiment Sekoly Alahady',
      'soumis'
    ),
    (
      b.stk,
      s.next_sunday,
      '[Démo] Journée portes ouvertes STK',
      'Psaume 100:1',
      '<p>La branche STK organise une journée portes ouvertes pour accueillir les nouveaux visiteurs.</p><ol><li>Visite des locaux</li><li>Présentation des ministères</li><li>Repas partagé</li></ol>',
      (s.next_sunday::timestamptz + time '14:00'),
      'Parc STK, Antananarivo',
      'approuvé'
    ),
    (
      b.miako,
      s.next_sunday,
      '[Démo] Collecte Miako Fiderana',
      null,
      '<p>Collecte spéciale pour le projet <strong>Miako Fiderana</strong> (matériaux et transport).</p><p>Les enveloppes seront disponibles à l''accueil.</p>',
      (s.next_sunday::timestamptz + time '11:00'),
      'Accueil principal',
      'brouillon'
    ),
    (
      b.aff,
      s.this_sunday,
      '[Démo] Annulation atelier jeunesse',
      null,
      '<p>En raison des conditions météo, l''atelier jeunesse prévu ce dimanche est <strong>reporté</strong>.</p><p>Nouvelle date communiquée prochainement.</p>',
      (s.this_sunday::timestamptz + time '15:00'),
      'Salle jeunesse AFF',
      'rejeté'
    ),
    (
      b.dorkasy,
      s.next_sunday,
      '[Démo] Concert de louange',
      'Psaume 150:6',
      '<p>Concert de louange inter-branches avec l''équipe Dorkasy.</p><p>Entrée libre, durée estimée 2 heures.</p>',
      (s.next_sunday::timestamptz + time '16:00'),
      'En ligne (lien Zoom communiqué par SMS)',
      'approuvé'
    ),
    (
      b.sekoly,
      s.next_sunday,
      '[Démo] Formation moniteurs',
      null,
      '<p>Session de formation des moniteurs du dimanche (pédagogie et sécurité).</p>',
      (s.next_sunday::timestamptz + time '13:30'),
      'Salle 2, Sekoly Alahady',
      'soumis'
    )
) as v(
  branch_id,
  target_sunday,
  sujet,
  verset,
  corps,
  event_date,
  location,
  status
)
where not exists (
  select 1 from public.announcements a where a.sujet like '[Démo]%'
)
and v.branch_id is not null;
