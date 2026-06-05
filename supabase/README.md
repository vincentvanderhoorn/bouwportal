# Supabase / PostgreSQL — BouwPortal

Voer de scripts uit in de **Supabase SQL Editor** in deze volgorde:

1. **`schema.sql`** — tabel `producten` + RLS (publiek leesbaar).
2. **`seed.sql`** — vult `producten` met de 30 producten.
3. **`bestellingen.sql`** — tabellen `bestellingen` + `bestelregels` + RLS.

`producten` en `seed.sql` heb je al uitgevoerd; alleen `bestellingen.sql` is nieuw.

## Tabellen

| Tabel | Doel |
|---|---|
| `producten` | Productcatalogus (meertalige `naam`/`beschrijving` als `jsonb`). |
| `bestellingen` | Order: contact, leveradres, bedragen, status. |
| `bestelregels` | Regels per order (product, aantal, stuksprijs als momentopname). |

## RLS-beleid (belangrijk)

- `producten` → publiek **leesbaar** (alleen `SELECT`).
- `bestellingen` / `bestelregels` → publiek **plaatsbaar** (`INSERT`), maar **niet** publiek leesbaar.

Reden: zonder login (Supabase Auth) zou publiek lezen betekenen dat iederéén alle
bestellingen kan inzien. Voor een demo kun je het optionele lees-beleid onderaan
`bestellingen.sql` activeren; voor productie hoort daar authenticatie bij.

## Seed opnieuw genereren

`seed.sql` wordt gegenereerd uit `src/data/producten.ts`:

```bash
node scripts/gen-seed.js
```
