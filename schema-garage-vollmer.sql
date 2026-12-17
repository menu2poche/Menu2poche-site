-- ============================================================
-- Garage Vollmer — tables Supabase (à exécuter APRÈS schema.sql)
-- Supabase > SQL Editor > coller tout ce fichier > Run.
-- Idempotent : relançable sans casser les données existantes.
--
-- Même modèle de sécurité de démarrage que schema.sql :
-- lecture publique des prestations et horaires, insertion
-- publique des rendez-vous et demandes de devis, gestion par
-- code garagiste côté navigateur. À durcir (Supabase Auth)
-- avant de vraies données clients sensibles. Voir README.md.
-- ============================================================

create extension if not exists pgcrypto;

-- ---------- Prestations et prix ----------
create table if not exists public.garage_prestations (
  id text primary key,
  nom text not null,
  description text default '',
  prix_cents int not null check (prix_cents >= 0),
  suffixe text default '',          -- ex. "/ pneu", "dès"
  duree text default '',
  actif boolean default true,
  position int default 0
);

insert into public.garage_prestations (id, nom, description, prix_cents, suffixe, duree, actif, position) values
  ('gv-pneu',        'Montage + équilibrage pneu', 'Par pneu, valve et équilibrage compris.', 1500, '/ pneu', '30 min', true, 1),
  ('gv-permutation', 'Permutation des pneus', 'Inversion avant / arrière pour une usure régulière.', 2900, '', '30 min', true, 2),
  ('gv-parallele',   'Parallélisme', 'Géométrie du train avant, réglage compris.', 5900, '', '45 min', true, 3),
  ('gv-diagnostic',  'Diagnostic électronique', 'Lecture des défauts et recherche de panne, valise multimarque.', 4900, '', '1 h', true, 4),
  ('gv-phares',      'Rénovation des phares', 'Polissage des optiques jaunies, les deux phares.', 5900, '', '1 h', true, 5),
  ('gv-clim',        'Recharge climatisation', 'Contrôle d''étanchéité et recharge du circuit.', 6900, '', '45 min', true, 6),
  ('gv-vidange',     'Vidange + filtre à huile', 'Huile moteur et filtre, remise à niveau des fluides. Selon véhicule.', 7900, 'dès', '45 min', true, 7),
  ('gv-revision',    'Révision complète', 'Vidange, filtres, points de contrôle constructeur. Selon véhicule.', 14900, 'dès', '2 h', true, 8),
  ('gv-plaquettes',  'Plaquettes de frein', 'Jeu de plaquettes avant ou arrière, pose comprise. Selon véhicule.', 8900, 'dès', '1 h', true, 9),
  ('gv-batterie',    'Batterie', 'Test de charge gratuit, remplacement si nécessaire. Selon modèle.', 9900, 'dès', '30 min', true, 10),
  ('gv-prect',       'Contrôle avant contrôle technique', 'Vérification des points de contre-visite les plus fréquents.', 3900, '', '45 min', true, 11),
  ('gv-essuie',      'Balais d''essuie-glace', 'Paire de balais, pose offerte.', 2900, 'dès', '15 min', true, 12)
on conflict (id) do nothing;

-- ---------- Réglages (horaires) ----------
-- horaires : tableau de 7 jours, index 0 = dimanche,
-- {"matin":[8,12],"aprem":[14,18]} ou null si fermé.
create table if not exists public.garage_reglages (
  id int primary key check (id = 1),
  horaires jsonb not null,
  updated_at timestamptz default now()
);

insert into public.garage_reglages (id, horaires) values (1, '[
  {"matin":null,"aprem":null},
  {"matin":[8,12],"aprem":[14,18]},
  {"matin":[8,12],"aprem":[14,18]},
  {"matin":[8,12],"aprem":[14,18]},
  {"matin":[8,12],"aprem":[14,18]},
  {"matin":[8,12],"aprem":[14,17]},
  {"matin":null,"aprem":null}
]'::jsonb)
on conflict (id) do nothing;

-- ---------- Rendez-vous ----------
create table if not exists public.garage_rendez_vous (
  id uuid primary key default gen_random_uuid(),
  prestation text not null,
  date date,
  heure text default '',
  nom text not null,
  telephone text not null,
  email text default '',
  vehicule text default '',
  message text default '',
  statut text not null default 'nouveau'
    check (statut in ('nouveau','confirme','termine','annule')),
  created_at timestamptz default now()
);

-- ---------- Demandes de devis ----------
create table if not exists public.garage_devis (
  id uuid primary key default gen_random_uuid(),
  marque text not null,
  modele text not null,
  annee text default '',
  motorisation text default '',
  kilometrage text default '',
  immatriculation text default '',
  panne text not null,
  nom text not null,
  telephone text not null,
  email text default '',
  statut text not null default 'nouveau'
    check (statut in ('nouveau','en_cours','devis_envoye','termine','sans_suite')),
  created_at timestamptz default now()
);

-- ============================================================
-- Row Level Security (modèle de démarrage, voir en-tête)
-- ============================================================
alter table public.garage_prestations enable row level security;
alter table public.garage_reglages enable row level security;
alter table public.garage_rendez_vous enable row level security;
alter table public.garage_devis enable row level security;

drop policy if exists "lecture publique garage prestations" on public.garage_prestations;
create policy "lecture publique garage prestations" on public.garage_prestations
  for select to anon, authenticated using (true);
drop policy if exists "maj garage prestations demarrage" on public.garage_prestations;
create policy "maj garage prestations demarrage" on public.garage_prestations
  for update to anon, authenticated using (true) with check (true);

drop policy if exists "lecture publique garage reglages" on public.garage_reglages;
create policy "lecture publique garage reglages" on public.garage_reglages
  for select to anon, authenticated using (true);
drop policy if exists "ecriture garage reglages demarrage" on public.garage_reglages;
create policy "ecriture garage reglages demarrage" on public.garage_reglages
  for insert to anon, authenticated with check (true);
drop policy if exists "maj garage reglages demarrage" on public.garage_reglages;
create policy "maj garage reglages demarrage" on public.garage_reglages
  for update to anon, authenticated using (true) with check (true);

drop policy if exists "insertion publique garage rdv" on public.garage_rendez_vous;
create policy "insertion publique garage rdv" on public.garage_rendez_vous
  for insert to anon, authenticated with check (true);
drop policy if exists "lecture garage rdv demarrage" on public.garage_rendez_vous;
create policy "lecture garage rdv demarrage" on public.garage_rendez_vous
  for select to anon, authenticated using (true);
drop policy if exists "maj garage rdv demarrage" on public.garage_rendez_vous;
create policy "maj garage rdv demarrage" on public.garage_rendez_vous
  for update to anon, authenticated using (true) with check (true);

drop policy if exists "insertion publique garage devis" on public.garage_devis;
create policy "insertion publique garage devis" on public.garage_devis
  for insert to anon, authenticated with check (true);
drop policy if exists "lecture garage devis demarrage" on public.garage_devis;
create policy "lecture garage devis demarrage" on public.garage_devis
  for select to anon, authenticated using (true);
drop policy if exists "maj garage devis demarrage" on public.garage_devis;
create policy "maj garage devis demarrage" on public.garage_devis
  for update to anon, authenticated using (true) with check (true);
