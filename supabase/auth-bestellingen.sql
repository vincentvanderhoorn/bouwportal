-- Dag 6: bestellingen koppelen aan de ingelogde gebruiker (Supabase Auth)
-- en het demo-leesbeleid vervangen door per-gebruiker RLS.
-- Voer uit in de Supabase SQL Editor.

-- 1. Koppeling aan de gebruiker. Nullable, met auth.uid() als default zodat
--    nieuwe orders automatisch de huidige gebruiker krijgen. Bestaande
--    (test)orders houden user_id = null en zijn daarna voor niemand zichtbaar.
alter table public.bestellingen
  add column if not exists user_id uuid references auth.users(id) default auth.uid();

-- 2. Oude policies weg (demo "publiek lezen" + open insert).
drop policy if exists "Bestellingen publiek lezen" on public.bestellingen;
drop policy if exists "Bestelregels publiek lezen" on public.bestelregels;
drop policy if exists "Bestelling plaatsen" on public.bestellingen;
drop policy if exists "Bestelregel plaatsen" on public.bestelregels;

-- 3. Nieuw beleid: een gebruiker ziet en plaatst alleen zijn eigen orders.
create policy "Eigen bestellingen lezen" on public.bestellingen
  for select using (auth.uid() = user_id);

create policy "Eigen bestelling plaatsen" on public.bestellingen
  for insert with check (auth.uid() = user_id);

create policy "Eigen bestelregels lezen" on public.bestelregels
  for select using (
    exists (
      select 1 from public.bestellingen b
      where b.id = bestelregels.bestelling_id and b.user_id = auth.uid()
    )
  );

create policy "Eigen bestelregels plaatsen" on public.bestelregels
  for insert with check (
    exists (
      select 1 from public.bestellingen b
      where b.id = bestelregels.bestelling_id and b.user_id = auth.uid()
    )
  );
