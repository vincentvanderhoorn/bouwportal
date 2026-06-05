-- Dag 7: admin-rol + beleid om alle bestellingen te beheren.
-- Voer uit in de Supabase SQL Editor.

-- 1. Tabel met admin-gebruikers.
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

alter table public.admins enable row level security;

-- Een gebruiker mag (alleen) controleren of hij zelf admin is.
drop policy if exists "Eigen adminrij lezen" on public.admins;
create policy "Eigen adminrij lezen" on public.admins
  for select using (auth.uid() = user_id);

-- 2. Helperfunctie: is de huidige gebruiker admin?
--    security definer omzeilt RLS, zodat het ook in policies veilig werkt.
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- 3. Admins mogen ALLE bestellingen lezen en de status bijwerken.
drop policy if exists "Admin leest alle bestellingen" on public.bestellingen;
create policy "Admin leest alle bestellingen" on public.bestellingen
  for select using (public.is_admin());

drop policy if exists "Admin werkt bestellingen bij" on public.bestellingen;
create policy "Admin werkt bestellingen bij" on public.bestellingen
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admin leest alle bestelregels" on public.bestelregels;
create policy "Admin leest alle bestelregels" on public.bestelregels
  for select using (public.is_admin());

-- 4. Maak jezelf admin (vervang het e-mailadres):
--    insert into public.admins (user_id)
--    select id from auth.users where email = 'jouw@email.nl'
--    on conflict do nothing;
