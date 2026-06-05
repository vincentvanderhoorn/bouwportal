-- BouwPortal — bestellingen & bestelregels (PostgreSQL / Supabase)
-- Voer dit uit in de Supabase SQL Editor, ná schema.sql (producten).

-- =========================================================================
-- 1. Bestellingen (de order: contact, leveradres, bedragen, status)
-- =========================================================================
create table if not exists public.bestellingen (
  id             uuid primary key default gen_random_uuid(),
  ordernummer    text not null unique,
  besteldatum    timestamptz not null default now(),

  -- Contactgegevens
  bedrijfsnaam   text not null,
  contactpersoon text not null,
  email          text not null,
  telefoon       text,

  -- Leveradres
  straat         text not null,
  huisnummer     text not null,
  toevoeging     text,
  postcode       text not null,
  plaats         text not null,
  leverdatum     date not null,
  opmerkingen    text,

  -- Bedragen (in euro's)
  subtotaal      numeric(10,2) not null,   -- excl. BTW
  btw_bedrag     numeric(10,2) not null,   -- 21%
  totaal         numeric(10,2) not null,   -- incl. BTW

  status         text not null default 'nieuw'
                 check (status in ('nieuw','in_behandeling','geleverd','geannuleerd'))
);

-- =========================================================================
-- 2. Bestelregels (één rij per product in een bestelling)
-- =========================================================================
create table if not exists public.bestelregels (
  id            uuid primary key default gen_random_uuid(),
  bestelling_id uuid not null references public.bestellingen(id) on delete cascade,
  product_id    integer not null references public.producten(id),
  naam          jsonb not null,             -- momentopname van de productnaam
  aantal        integer not null check (aantal > 0),
  stuksprijs    numeric(10,2) not null,     -- prijs excl. BTW bij bestellen
  regeltotaal   numeric(10,2) not null      -- stuksprijs * aantal
);

create index if not exists bestelregels_bestelling_idx
  on public.bestelregels (bestelling_id);

-- =========================================================================
-- 3. Row Level Security
-- =========================================================================
alter table public.bestellingen enable row level security;
alter table public.bestelregels enable row level security;

-- Een bezoeker mag een bestelling + regels PLAATSEN (insert) met de
-- publishable key. Lezen is bewust NIET publiek toegestaan: zonder login
-- zouden anders alle bestellingen voor iedereen zichtbaar zijn.
drop policy if exists "Bestelling plaatsen" on public.bestellingen;
create policy "Bestelling plaatsen" on public.bestellingen
  for insert
  with check (true);

drop policy if exists "Bestelregel plaatsen" on public.bestelregels;
create policy "Bestelregel plaatsen" on public.bestelregels
  for insert
  with check (true);

-- -------------------------------------------------------------------------
-- OPTIONEEL (alleen voor demo, NIET voor productie): bestellingen publiek
-- leesbaar maken zodat de "Mijn bestellingen"-pagina ze kan tonen zonder
-- login. Haal het commentaar weg om dit te activeren.
--
-- create policy "Bestellingen publiek lezen" on public.bestellingen
--   for select using (true);
-- create policy "Bestelregels publiek lezen" on public.bestelregels
--   for select using (true);
-- -------------------------------------------------------------------------
