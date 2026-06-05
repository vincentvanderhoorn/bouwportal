-- DEMO: maak bestellingen + bestelregels publiek leesbaar, zodat de
-- BestellingenPagina alle orders kan tonen zonder login.
--
-- ⚠️ LET OP: hiermee kan IEDEREEN met de publishable key alle bestellingen
-- (incl. contact- en adresgegevens) inzien. Alleen voor demo/ontwikkeling,
-- NIET voor productie — gebruik daar Supabase Auth.

drop policy if exists "Bestellingen publiek lezen" on public.bestellingen;
create policy "Bestellingen publiek lezen" on public.bestellingen
  for select using (true);

drop policy if exists "Bestelregels publiek lezen" on public.bestelregels;
create policy "Bestelregels publiek lezen" on public.bestelregels
  for select using (true);
