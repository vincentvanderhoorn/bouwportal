import React from "react";
import { Link } from "react-router-dom";
import { producten, Product, Categorie } from "../data/producten";
import { useTaal } from "../i18n/LanguageContext";
import ProductCard from "../components/ProductCard";
import "./pages.css";
import "./HomePage.css";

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

// Goedkoopste product per categorie (5), aangevuld met het goedkoopste
// overige product tot 6 uitgelichte producten.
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

function HomePage({ onVoegToe }: HomePageProps) {
  const { t, categorie } = useTaal();
  const uitgelicht = uitgelichteProducten();

  return (
    <>
      {/* Hero */}
      <section className="hero">
        <div className="hero__inhoud">
          <h1 className="hero__titel">{t("home.hero.titel")}</h1>
          <p className="hero__subtitel">{t("home.hero.subtitel")}</p>
          <Link to="/producten" className="knop-pil hero__knop">
            {t("home.hero.knop")}
          </Link>
        </div>
      </section>

      {/* USP-balk */}
      <div className="usp-balk">
        <span className="usp-balk__item">🚚 {t("home.usp.levering")}</span>
        <span className="usp-balk__scheiding" aria-hidden="true">
          •
        </span>
        <span className="usp-balk__item">📦 {t("home.usp.minimum")}</span>
        <span className="usp-balk__scheiding" aria-hidden="true">
          •
        </span>
        <span className="usp-balk__item">🧾 {t("home.usp.factuur")}</span>
      </div>

      {/* Categorie-overzicht */}
      <section className="pagina">
        <h2 className="pagina__titel">{t("home.categorieen")}</h2>
        <div className="categorie-grid">
          {categorieKaarten.map(({ categorie: cat, icoon }) => (
            <Link
              key={cat}
              to={`/producten?categorie=${cat}`}
              className="categorie-kaart"
            >
              <span className="categorie-kaart__icoon">{icoon}</span>
              <span className="categorie-kaart__naam">{categorie(cat)}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Uitgelichte producten */}
      <section className="pagina">
        <h2 className="pagina__titel">{t("home.uitgelicht")}</h2>
        <div className="product-grid">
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
