import React, { useMemo, useState } from "react";
import { producten, Categorie, Product } from "../data/producten";
import { useTaal } from "../i18n/LanguageContext";
import ProductCard from "./ProductCard";
import "./ProductLijst.css";

type CategorieFilter = "Alle" | Categorie;
type Sortering = "geen" | "prijs-oplopend" | "prijs-aflopend";

const categorieFilters: CategorieFilter[] = [
  "Alle",
  "Cement",
  "Hout",
  "Staal",
  "Afwerking",
  "Gereedschap",
];

interface ProductLijstProps {
  onVoegToe: (product: Product, aantal: number) => void;
}

function ProductLijst({ onVoegToe }: ProductLijstProps) {
  const { t, tekst, categorie } = useTaal();
  const [zoekterm, setZoekterm] = useState("");
  const [actieveCategorie, setActieveCategorie] =
    useState<CategorieFilter>("Alle");
  const [sortering, setSortering] = useState<Sortering>("geen");

  const gefilterd = useMemo(() => {
    const term = zoekterm.trim().toLowerCase();

    let resultaat = producten.filter((product) => {
      const voldoetAanCategorie =
        actieveCategorie === "Alle" || product.categorie === actieveCategorie;

      const voldoetAanZoekterm =
        term === "" ||
        tekst(product.naam).toLowerCase().includes(term) ||
        product.merk.toLowerCase().includes(term);

      return voldoetAanCategorie && voldoetAanZoekterm;
    });

    if (sortering === "prijs-oplopend") {
      resultaat = [...resultaat].sort((a, b) => a.prijs - b.prijs);
    } else if (sortering === "prijs-aflopend") {
      resultaat = [...resultaat].sort((a, b) => b.prijs - a.prijs);
    }

    return resultaat;
  }, [zoekterm, actieveCategorie, sortering, tekst]);

  return (
    <div className="product-lijst">
      <div className="product-lijst__bedieningen">
        <input
          type="search"
          className="product-lijst__zoekbalk"
          placeholder={t("lijst.zoeken")}
          value={zoekterm}
          onChange={(e) => setZoekterm(e.target.value)}
        />

        <div className="product-lijst__filters">
          {categorieFilters.map((filter) => (
            <button
              key={filter}
              type="button"
              className={
                "filter-knop" +
                (actieveCategorie === filter ? " filter-knop--actief" : "")
              }
              onClick={() => setActieveCategorie(filter)}
            >
              {filter === "Alle" ? t("filter.alle") : categorie(filter)}
            </button>
          ))}
        </div>

        <select
          className="product-lijst__sortering"
          value={sortering}
          onChange={(e) => setSortering(e.target.value as Sortering)}
        >
          <option value="geen">{t("sorteer.label")}</option>
          <option value="prijs-oplopend">{t("sorteer.laaghoog")}</option>
          <option value="prijs-aflopend">{t("sorteer.hooglaag")}</option>
        </select>
      </div>

      <p className="product-lijst__telling">
        {gefilterd.length === 1
          ? t("lijst.gevonden_een")
          : t("lijst.gevonden_meer", { n: gefilterd.length })}
      </p>

      {gefilterd.length > 0 ? (
        <div className="product-grid">
          {gefilterd.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onVoegToe={onVoegToe}
            />
          ))}
        </div>
      ) : (
        <p className="product-lijst__leeg">{t("lijst.leeg")}</p>
      )}
    </div>
  );
}

export default ProductLijst;
