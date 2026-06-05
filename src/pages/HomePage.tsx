import React from "react";
import { Link } from "react-router-dom";
import { Product, Categorie } from "../data/producten";
import { useTaal } from "../i18n/LanguageContext";
import { useProducten } from "../hooks/useProducten";
import ProductCard, { categorieTint } from "../components/ProductCard";

interface HomePageProps {
  onVoegToe: (product: Product, aantal: number) => void;
}

const categorieKaarten: { categorie: Categorie; icoon: string }[] = [
  { categorie: "Cement", icoon: "🧱" },
  { categorie: "Hout", icoon: "🪵" },
  { categorie: "Staal", icoon: "🔩" },
  { categorie: "Afwerking", icoon: "🎨" },
  { categorie: "Gereedschap", icoon: "🛠️" },
];

// Goedkoopste product per categorie (max 5), aangevuld tot 6.
function uitgelichteProducten(producten: Product[]): Product[] {
  if (producten.length === 0) return [];
  const goedkoopstePerCategorie = categorieKaarten
    .map(({ categorie }) => {
      const inCategorie = producten.filter((p) => p.categorie === categorie);
      return inCategorie.length
        ? inCategorie.reduce((min, p) => (p.prijs < min.prijs ? p : min))
        : null;
    })
    .filter((p): p is Product => p !== null);

  const gekozen = new Set(goedkoopstePerCategorie.map((p) => p.id));
  const rest = producten.filter((p) => !gekozen.has(p.id));
  const extra = rest.length
    ? [rest.reduce((min, p) => (p.prijs < min.prijs ? p : min))]
    : [];
  return [...goedkoopstePerCategorie, ...extra].slice(0, 6);
}

const PijlIcoon = (
  <svg
    viewBox="0 0 24 24"
    className="h-5 w-5 shrink-0 text-ink-subtle transition-all duration-200 group-hover:translate-x-1 group-hover:text-primary-600"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M4.5 12h15m0 0-6-6m6 6-6 6" />
  </svg>
);

const sectie = "mx-auto max-w-[1280px] px-6 py-14";
const sectieTitel =
  "mb-6 font-display text-[34px] font-semibold leading-tight tracking-tight text-ink max-[640px]:text-[28px]";

const uspIconen: Record<string, React.ReactNode> = {
  levering: (
    <path d="M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 0 0-3.213-9.193 2.056 2.056 0 0 0-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 0 0-10.026 0 1.106 1.106 0 0 0-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
  ),
  advies: (
    <path d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 0 1 .865-.501 48.172 48.172 0 0 0 3.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z" />
  ),
  factuur: (
    <path d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
  ),
  loyaliteit: (
    <path d="M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z" />
  ),
};

function UspItem({ sleutel, label }: { sleutel: string; label: string }) {
  return (
    <div className="flex items-center justify-center gap-3 text-center sm:justify-start sm:text-left">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-white">
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {uspIconen[sleutel]}
        </svg>
      </span>
      <span className="text-sm font-medium text-white">{label}</span>
    </div>
  );
}

function HomePage({ onVoegToe }: HomePageProps) {
  const { t, categorie } = useTaal();
  const { producten } = useProducten();
  const uitgelicht = uitgelichteProducten(producten);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#1a1a2e]">
        <div className="hero-patroon pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(28,130,242,0.22),transparent_60%)]" />
        <div className="relative mx-auto max-w-[820px] px-6 py-28 text-center max-[640px]:py-20">
          <h1 className="mb-5 font-display text-[60px] font-bold leading-[1.05] tracking-tight text-white max-[640px]:text-[38px]">
            {t("home.hero.titel")}
          </h1>
          <p className="mx-auto mb-9 max-w-[620px] text-[21px] leading-snug tracking-tight text-white/70 max-[640px]:text-lg">
            {t("home.hero.subtitel")}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/producten"
              className="inline-flex min-h-[48px] items-center justify-center rounded-lg bg-primary-600 px-7 py-3.5 text-[17px] font-semibold text-white no-underline transition hover:bg-primary-700"
            >
              {t("home.hero.knop")}
            </Link>
            <a
              href="#voordelen"
              className="inline-flex min-h-[48px] items-center justify-center rounded-lg border border-white/40 px-7 py-3.5 text-[17px] font-medium text-white no-underline transition hover:bg-white/10"
            >
              {t("home.hero.voordelen")}
            </a>
          </div>
        </div>
      </section>

      {/* Categorie-grid */}
      <section className={sectie}>
        <h2 className={sectieTitel}>{t("home.categorieen")}</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {categorieKaarten.map(({ categorie: cat, icoon }) => (
            <Link
              key={cat}
              to={`/producten?categorie=${cat}`}
              className="group flex items-center gap-4 rounded-lg border border-border bg-surface p-4 no-underline transition duration-200 hover:border-primary-300 hover:bg-primary-50"
            >
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-2xl ${categorieTint[cat]}`}
              >
                {icoon}
              </span>
              <span className="flex-1 text-[15px] font-semibold tracking-tight text-ink">
                {categorie(cat)}
              </span>
              {PijlIcoon}
            </Link>
          ))}
        </div>
      </section>

      {/* Uitgelichte producten */}
      <section className={`${sectie} pt-0`}>
        <h2 className={sectieTitel}>{t("home.uitgelicht")}</h2>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-7">
          {uitgelicht.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onVoegToe={onVoegToe}
            />
          ))}
        </div>
      </section>

      {/* USP-balk */}
      <section id="voordelen" className="scroll-mt-16 bg-ink">
        <div className="mx-auto grid max-w-[1280px] gap-6 px-6 py-10 sm:grid-cols-2 lg:grid-cols-4">
          <UspItem sleutel="levering" label={t("home.usp.levering")} />
          <UspItem sleutel="advies" label={t("home.usp.advies")} />
          <UspItem sleutel="factuur" label={t("home.usp.factuur")} />
          <UspItem sleutel="loyaliteit" label={t("home.usp.loyaliteit")} />
        </div>
      </section>
    </>
  );
}

export default HomePage;
