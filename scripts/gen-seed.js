/*
 * Genereert supabase/seed.sql uit src/data/producten.ts.
 * Gebruik: node scripts/gen-seed.js
 */
const ts = require("typescript");
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const bron = fs.readFileSync(path.join(root, "src/data/producten.ts"), "utf8");

// Transpileer de TypeScript naar CommonJS en voer het uit om de data te lezen.
const js = ts.transpileModule(bron, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2019,
  },
}).outputText;

const mod = { exports: {} };
new Function("exports", "require", "module", js)(mod.exports, require, mod);
const producten = mod.exports.producten;

const esc = (s) => String(s).replace(/'/g, "''");

const rijen = producten.map((p) => {
  const naam = esc(JSON.stringify(p.naam));
  const beschrijving = esc(JSON.stringify(p.beschrijving));
  return `  (${p.id}, '${naam}'::jsonb, '${esc(p.categorie)}', '${esc(
    p.merk
  )}', ${p.prijs}, '${esc(p.eenheid)}', ${p.minimumAfname}, '${beschrijving}'::jsonb, ${p.voorraad})`;
});

const sql = `-- Seed: ${producten.length} producten (gegenereerd uit src/data/producten.ts)
-- Voer uit ná schema.sql.
insert into public.producten
  (id, naam, categorie, merk, prijs, eenheid, minimum_afname, beschrijving, voorraad)
values
${rijen.join(",\n")}
on conflict (id) do nothing;
`;

fs.writeFileSync(path.join(root, "supabase/seed.sql"), sql);
console.log(`seed.sql geschreven met ${producten.length} producten.`);
