-- ============================================================
-- Menu2Poche — schéma Supabase (Postgres)
-- À coller dans Supabase > SQL Editor > Run. Idempotent :
-- relançable sans casser les données existantes.
--
-- MODÈLE DE SÉCURITÉ DE DÉMARRAGE (à lire honnêtement) :
--   * Lecture publique des commerces, catégories et articles
--     (les menus doivent être visibles sans compte).
--   * Insertion publique des commandes et des demandes de devis
--     (les clients commandent sans compte).
--   * Lecture et mise à jour des commandes et devis ouvertes au
--     rôle "anon" dans ce modèle de démarrage, parce que
--     l'espace commerçant / admin est protégé par un code côté
--     navigateur. LIMITE : quelqu'un qui connaît l'URL Supabase
--     et la clé anon (publique) pourrait lire les commandes et
--     devis en contournant le code. C'est acceptable pour tester
--     et pour une démo, PAS pour de vrais clients avec de
--     vraies données personnelles.
--   * Voie de durcissement avant vrais clients (README.md) :
--     comptes Supabase Auth pour l'équipe et chaque commerçant,
--     politiques RLS "authenticated" limitées à leur commerce,
--     ou fonctions RPC / Edge Functions qui vérifient le code
--     commerçant côté serveur avant de renvoyer les commandes.
-- ============================================================

create extension if not exists pgcrypto;

-- ---------- Commerces ----------
create table if not exists public.commerces (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  nom text not null,
  type text default '',
  ville text default '',
  telephone text default '',
  formule text default 'commande' check (formule in ('simple','commande','paiement')),
  code_commercant text not null default '0000',
  infos text default '',
  hero text default '',
  sauces jsonb default '[]'::jsonb,
  actif boolean default true,
  created_at timestamptz default now()
);

-- ---------- Catégories et articles du menu ----------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  commerce_id uuid not null references public.commerces(id) on delete cascade,
  slug text not null,
  label text not null,
  note text default '',
  image text default '',
  position int default 0,
  unique (commerce_id, slug)
);

create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  commerce_id uuid not null references public.commerces(id) on delete cascade,
  categorie_id uuid not null references public.categories(id) on delete cascade,
  slug text not null,
  nom text not null,
  prix_cents int not null check (prix_cents >= 0),
  description text default '',
  image text default '',
  ingredients jsonb default '[]'::jsonb,   -- retirables (« SANS … »)
  sauce_obligatoire boolean default false,  -- 1-2 sauces ou sans sauce
  groupes jsonb default '[]'::jsonb,        -- options (formule, pain, viandes, taille…)
  badge text default '',
  position int default 0,
  unique (commerce_id, slug)
);

-- ---------- Commandes ----------
create table if not exists public.commandes (
  id uuid primary key default gen_random_uuid(),
  commerce_slug text not null references public.commerces(slug) on delete cascade,
  numero text,
  type text not null check (type in ('en_ligne','sur_place')),
  table_numero text,
  client_nom text default '',
  lignes jsonb not null default '[]'::jsonb,
  -- lignes : [{nom, qte, prix_cents, options[], sauces[], sans[]}]
  total_cents int not null check (total_cents >= 0),
  statut text not null default 'nouvelle'
    check (statut in ('nouvelle','preparation','prete','servie','annulee')),
  paiement_statut text not null
    check (paiement_statut in ('payee_en_ligne','non_payee','payee_comptoir')),
  paiement_moyen text default '',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Numéro de commande lisible, généré côté base : CMD-000123
create sequence if not exists public.commandes_numero_seq;
create or replace function public.commandes_numero()
returns trigger language plpgsql as $$
begin
  if new.numero is null or new.numero = '' then
    new.numero := 'CMD-' || lpad(nextval('public.commandes_numero_seq')::text, 6, '0');
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists commandes_numero_trg on public.commandes;
create trigger commandes_numero_trg
  before insert or update on public.commandes
  for each row execute function public.commandes_numero();

create index if not exists commandes_slug_date_idx
  on public.commandes (commerce_slug, created_at desc);

-- ---------- Demandes de devis ----------
create table if not exists public.devis_demandes (
  id uuid primary key default gen_random_uuid(),
  commerce text not null,
  contact text not null,
  telephone text not null,
  email text default '',
  ville text not null,
  formule text not null,
  options jsonb default '[]'::jsonb,
  signature_jour_meme boolean default false,
  total_creation_cents int default 0,
  abonnement_cents int default 0,
  jour_rappel date,
  creneau_rappel text default '',
  message text default '',
  statut text not null default 'Nouvelle'
    check (statut in ('Nouvelle','À rappeler','Rappelée','Signée','Sans suite')),
  created_at timestamptz default now()
);

-- ============================================================
-- Row Level Security
-- ============================================================
alter table public.commerces enable row level security;
alter table public.categories enable row level security;
alter table public.articles enable row level security;
alter table public.commandes enable row level security;
alter table public.devis_demandes enable row level security;

-- Menus : lecture publique
drop policy if exists "lecture publique commerces" on public.commerces;
create policy "lecture publique commerces" on public.commerces
  for select to anon, authenticated using (true);
drop policy if exists "lecture publique categories" on public.categories;
create policy "lecture publique categories" on public.categories
  for select to anon, authenticated using (true);
drop policy if exists "lecture publique articles" on public.articles;
create policy "lecture publique articles" on public.articles
  for select to anon, authenticated using (true);

-- Écriture des commerces : modèle de démarrage (admin par code).
-- À restreindre au rôle authenticated dès l'ajout de Supabase Auth.
drop policy if exists "ecriture commerces demarrage" on public.commerces;
create policy "ecriture commerces demarrage" on public.commerces
  for insert to anon, authenticated with check (true);
drop policy if exists "maj commerces demarrage" on public.commerces;
create policy "maj commerces demarrage" on public.commerces
  for update to anon, authenticated using (true) with check (true);

-- Commandes : insertion publique (clients sans compte),
-- lecture / mise à jour / suppression en modèle de démarrage.
drop policy if exists "insertion publique commandes" on public.commandes;
create policy "insertion publique commandes" on public.commandes
  for insert to anon, authenticated with check (true);
drop policy if exists "lecture commandes demarrage" on public.commandes;
create policy "lecture commandes demarrage" on public.commandes
  for select to anon, authenticated using (true);
drop policy if exists "maj commandes demarrage" on public.commandes;
create policy "maj commandes demarrage" on public.commandes
  for update to anon, authenticated using (true) with check (true);
drop policy if exists "suppression commandes demarrage" on public.commandes;
create policy "suppression commandes demarrage" on public.commandes
  for delete to anon, authenticated using (true);

-- Devis : insertion publique, gestion en modèle de démarrage.
drop policy if exists "insertion publique devis" on public.devis_demandes;
create policy "insertion publique devis" on public.devis_demandes
  for insert to anon, authenticated with check (true);
drop policy if exists "lecture devis demarrage" on public.devis_demandes;
create policy "lecture devis demarrage" on public.devis_demandes
  for select to anon, authenticated using (true);
drop policy if exists "maj devis demarrage" on public.devis_demandes;
create policy "maj devis demarrage" on public.devis_demandes
  for update to anon, authenticated using (true) with check (true);

-- ============================================================
-- Realtime : pousser les commandes en direct vers les tablettes
-- ============================================================
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'commandes'
  ) then
    alter publication supabase_realtime add table public.commandes;
  end if;
end $$;
