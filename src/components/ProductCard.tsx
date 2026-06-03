import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Product } from "../data/producten";
import { useTaal } from "../i18n/LanguageContext";
import "./ProductCard.css";

interface ProductCardProps {
  product: Product;
  onVoegToe: (product: Product, aantal: number) => void;
}

type VoorraadCode = "op" | "beperkt" | "uit";

function voorraadStatus(voorraad: number): {
  code: VoorraadCode;
  className: string;
} {
  if (voorraad <= 0) {
    return { code: "uit", className: "voorraad--uitverkocht" };
  }
  if (voorraad < 50) {
    return { code: "beperkt", className: "voorraad--beperkt" };
  }
  return { code: "op", className: "voorraad--op-voorraad" };
}

function ProductCard({ product, onVoegToe }: ProductCardProps) {
  const { t, tekst, formatEuro, categorie, eenheid } = useTaal();
  const status = voorraadStatus(product.voorraad);
  const uitverkocht = product.voorraad <= 0;

  // Korte bevestiging na het toevoegen.
  const [toegevoegd, setToegevoegd] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const handleToevoegen = () => {
    onVoegToe(product, product.minimumAfname);
    setToegevoegd(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToegevoegd(false), 1400);
  };

  return (
    <div className="product-card">
      <span
        className={`product-card__badge categorie--${product.categorie.toLowerCase()}`}
      >
        {categorie(product.categorie)}
      </span>

      <h2 className="product-card__naam">
        <Link to={`/product/${product.id}`} className="product-card__naam-link">
          {tekst(product.naam)}
        </Link>
      </h2>
      <p className="product-card__merk">{product.merk}</p>
      <p className="product-card__beschrijving">{tekst(product.beschrijving)}</p>

      <div className="product-card__prijs">
        {formatEuro(product.prijs)}
        <span className="product-card__eenheid">
          {" "}
          / {eenheid(product.eenheid)}
        </span>
        <span className="product-card__btw">{t("kaart.exclbtw")}</span>
      </div>

      <div className={`product-card__voorraad ${status.className}`}>
        <span className="voorraad__stip" />
        {t(`voorraad.${status.code}`)}
      </div>

      <button
        className={`product-card__toevoegen${
          toegevoegd ? " product-card__toevoegen--toegevoegd" : ""
        }`}
        disabled={uitverkocht}
        type="button"
        onClick={handleToevoegen}
      >
        {toegevoegd ? t("knop.toegevoegd") : t("knop.voegtoe")}
      </button>
    </div>
  );
}

export default ProductCard;
