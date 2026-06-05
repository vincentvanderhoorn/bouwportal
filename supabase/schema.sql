-- BouwPortal — productcatalogus (PostgreSQL / Supabase)
-- Voer dit uit in de Supabase SQL Editor, gevolgd door seed.sql.

create table if not exists public.producten (
  id              integer primary key,
  naam            jsonb   not null,           -- { nl, en, it, de }
  categorie       text    not null check (categorie in ('Cement','Hout','Staal','Afwerking','Gereedschap')),
  merk            text    not null,
  prijs           numeric(10,2) not null,     -- exclusief BTW
  eenheid         text    not null,
  minimum_afname  integer not null default 1,
  beschrijving    jsonb   not null,           -- { nl, en, it, de }
  voorraad        integer not null default 0
);

-- Row Level Security: de catalogus is publiek leesbaar (anon key, alleen SELECT).
alter table public.producten enable row level security;

drop policy if exists "Publiek lezen" on public.producten;
create policy "Publiek lezen" on public.producten
  for select
  using (true);
