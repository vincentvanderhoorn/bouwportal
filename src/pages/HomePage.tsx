import React from "react";
import { Link } from "react-router-dom";
import { producten, Product, Categorie } from "../data/producten";
import { useTaal } from "../i18n/LanguageContext";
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

// Goedkoopste product per categorie (5), aangevuld tot 6.
function uitgelichteProducten(): Product[] {
  const goedkoopstePerCategorie = categorieKaarten.map(({ categorie }) =>
    producten
      .filter((p) => p.categorie === categorie)
      .reduce((min, p) => (p.prijs < min.prijs ? p : min))
  );
  const gekozen = new Set(goedkoopstePerCategorie.map((p) => p.id));
  const extra = producten
    .filter((p) => !gekozen.has(p.id))
    .reduce((min, p) => (p.prijs < min.prijs ? p : min));
  return [...goedkoopstePerCategorie, extra];
}

const sectie = "mx-auto max-w-[1280px] px-6 pt-10 pb-16";
const sectieTitel =
  "mb-6 font-display text-[40px] leading-[1.05] font-semibold tracking-tight text-ink max-[640px]:text-3xl";

function HomePage({ onVoegToe }: HomePageProps) {
  const { t, categorie } = useTaal();
  const uitgelicht = uitgelichteProducten();

  return (
    <>
      {/* Hero */}
      <section className="bg-[radial-gradient(120%_120%_at_50%_0%,#2b2b30_0%,#1d1d1f_55%,#131315_100%)] px-6 pb-28 pt-28 text-white max-[640px]:py-20">
        <div className="mx-auto max-w-[820px] text-center">
          <h1 className="mb-5 font-display text-[60px] font-semibold leading-[1.04] tracking-tight max-[640px]:text-[38px]">
            {t("home.hero.titel")}
          </h1>
          <p className="mx-auto mb-8 max-w-[640px] text-[21px] leading-snug tracking-tight text-[#c7c7cc] max-[640px]:text-lg">
            {t("home.hero.subtitel")}
          </p>
          <Link
            to="/producten"
            className="inline-block min-h-[44px] rounded-full bg-primary-600 px-8 py-3.5 text-lg text-white no-underline transition hover:bg-primary-700"
          >
            {t("home.hero.knop")}
          </Link>
        </div>
      </section>

      {/* USP-balk */}
      <div className="flex flex-wrap items-center justify-center gap-4 border-b border-black/[0.08] bg-white px-6 py-[18px] text-[15px] font-medium tracking-tight text-ink">
        <span>🚚 {t("home.usp.levering")}</span>
        <span className="text-line" aria-hidden="true">
          •
        </span>
        <span>📦 {t("home.usp.minimum")}</span>
        <span className="text-line" aria-hidden="true">
          •
        </span>
        <span>🧾 {t("home.usp.factuur")}</span>
      </div>

      {/* Categorie-overzicht */}
      <section className={sectie}>
        <h2 className={sectieTitel}>{t("home.categorieen")}</h2>
        <div className="grid grid-cols-5 gap-5 max-[900px]:grid-cols-2 max-[480px]:grid-cols-1">
          {categorieKaarten.map(({ categorie: cat, icoon }) => (
            <Link
              key={cat}
              to={`/producten?categorie=${cat}`}
              className="flex flex-col items-center gap-3 rounded-[18px] bg-white p-7 text-center no-underline shadow-[0_4px_16px_rgba(0,0,0,0.06)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(0,0,0,0.12)]"
            >
              <span
                className={`flex h-14 w-14 items-center justify-center rounded-full text-3xl ${categorieTint[cat]}`}
              >
                {icoon}
              </span>
              <span className="text-base font-semibold tracking-tight text-ink">
                {categorie(cat)}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Uitgelichte producten */}
      <section className={sectie}>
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
    </>
  );
}

export default HomePage;
