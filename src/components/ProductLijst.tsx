import React, { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Categorie, Product } from "../data/producten";
import { useTaal } from "../i18n/LanguageContext";
import { useProducten } from "../hooks/useProducten";
import ProductCard from "./ProductCard";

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
  const { producten, laden, fout } = useProducten();
  const [zoekterm, setZoekterm] = useState("");
  const [sortering, setSortering] = useState<Sortering>("geen");

  // De actieve categorie staat in de URL (?categorie=Hout), zodat hij vanuit
  // links (bijv. de homepage) gezet kan worden en deelbaar is.
  const [searchParams, setSearchParams] = useSearchParams();
  const paramCategorie = searchParams.get("categorie");
  const actieveCategorie: CategorieFilter =
    paramCategorie && (categorieFilters as string[]).includes(paramCategorie)
      ? (paramCategorie as CategorieFilter)
      : "Alle";

  const kiesCategorie = (filter: CategorieFilter) => {
    const nieuw = new URLSearchParams(searchParams);
    if (filter === "Alle") {
      nieuw.delete("categorie");
    } else {
      nieuw.set("categorie", filter);
    }
    setSearchParams(nieuw);
  };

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
  }, [producten, zoekterm, actieveCategorie, sortering, tekst]);

  return (
    <div>
      <div className="sticky top-16 z-[5] flex flex-wrap items-center gap-3 bg-surface-muted py-4">
        <input
          type="search"
          className="min-w-[200px] flex-1 rounded-full border border-border bg-white px-[18px] py-3 text-[17px] tracking-tight text-ink outline-none transition placeholder:text-ink-subtle focus:border-primary-600 focus:ring-4 focus:ring-primary-600/25"
          placeholder={t("lijst.zoeken")}
          value={zoekterm}
          onChange={(e) => setZoekterm(e.target.value)}
        />

        <div className="flex flex-wrap gap-2">
          {categorieFilters.map((filter) => {
            const actief = actieveCategorie === filter;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => kiesCategorie(filter)}
                className={`rounded-full border px-4 py-2 text-sm tracking-tight transition ${
                  actief
                    ? "border-ink bg-ink text-white"
                    : "border-border bg-white text-ink hover:border-border-strong"
                }`}
              >
                {filter === "Alle" ? t("filter.alle") : categorie(filter)}
              </button>
            );
          })}
        </div>

        <select
          className="cursor-pointer rounded-xl border border-border bg-white px-4 py-[11px] text-[15px] tracking-tight text-ink outline-none"
          value={sortering}
          onChange={(e) => setSortering(e.target.value as Sortering)}
        >
          <option value="geen">{t("sorteer.label")}</option>
          <option value="prijs-oplopend">{t("sorteer.laaghoog")}</option>
          <option value="prijs-aflopend">{t("sorteer.hooglaag")}</option>
        </select>
      </div>

      {fout ? (
        <p className="py-16 text-center text-[17px] tracking-tight text-error-text">
          {t("status.fout")}
        </p>
      ) : laden ? (
        <p className="py-16 text-center text-[17px] tracking-tight text-ink-muted">
          {t("status.laden")}
        </p>
      ) : (
        <>
          <p className="my-5 text-sm tracking-tight text-ink-muted">
            {gefilterd.length === 1
              ? t("lijst.gevonden_een")
              : t("lijst.gevonden_meer", { n: gefilterd.length })}
          </p>

          {gefilterd.length > 0 ? (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-7">
              {gefilterd.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onVoegToe={onVoegToe}
                />
              ))}
            </div>
          ) : (
            <p className="py-16 text-center text-[17px] tracking-tight text-ink-muted">
              {t("lijst.leeg")}
            </p>
          )}
        </>
      )}
    </div>
  );
}

export default ProductLijst;
