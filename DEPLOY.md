# BouwPortal — online zetten

De app is een Create React App-SPA met Supabase als backend. Deployen = de
statische build hosten + de Supabase-env-variabelen instellen op de host.

## 1. Naar GitHub

```bash
# (eenmalig) repo aanmaken op github.com, daarna:
git remote add origin https://github.com/<gebruiker>/bouwportal.git
git push -u origin main
```

Of met de GitHub CLI:

```bash
gh repo create bouwportal --private --source=. --push
```

> `.env` staat in `.gitignore` en wordt dus **niet** meegepusht — de sleutels
> zet je op de host (stap 2/3).

## 2. Vercel (aanbevolen voor CRA)

1. vercel.com → **Add New → Project** → importeer de GitHub-repo.
2. Framework preset: **Create React App** (Build: `npm run build`, Output: `build`).
3. **Environment Variables** toevoegen:
   - `REACT_APP_SUPABASE_URL` = `https://awakpsbzpyjpccqqbjzq.supabase.co`
   - `REACT_APP_SUPABASE_ANON_KEY` = `sb_publishable_...`
4. **Deploy.** `vercel.json` zorgt voor SPA-routing (deeplinks/refresh werken).

## 3. Netlify (alternatief)

1. netlify.com → **Add new site → Import an existing project** → GitHub-repo.
2. Build command `npm run build`, publish directory `build` (staat ook in `netlify.toml`).
3. **Site settings → Environment variables**: dezelfde twee `REACT_APP_*`-variabelen.
4. Deploy. `public/_redirects` + `netlify.toml` regelen de SPA-routing.

## 4. Supabase afstellen voor productie

- **Authentication → URL Configuration**: zet **Site URL** op je productie-URL
  (bijv. `https://bouwportal.vercel.app`) en voeg die toe aan de redirect-allowlist.
- **Authentication → Email**: zet **"Confirm email" weer AAN** voor productie
  (stond uit voor lokaal testen). Overweeg een eigen SMTP i.v.m. de rate-limit
  van de ingebouwde maildienst.
- De RLS-policies (eigen orders + admin) en de publishable key zijn veilig voor
  productie; gebruik **nooit** de `service_role`/secret key in de frontend.

## Belangrijk
- De host bouwt met `CI=true`: ESLint-waarschuwingen worden dan **fouten**.
  `CI=true npm run build` lokaal draaien vóór je pusht voorkomt verrassingen.
- Env-variabelen worden bij CRA **tijdens de build** ingebakken — na het wijzigen
  ervan moet je opnieuw deployen.
