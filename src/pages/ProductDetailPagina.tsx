import React, { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { producten, Product } from "../data/producten";
import { useTaal } from "../i18n/LanguageContext";
import "./pages.css";
import "./ProductDetailPagina.css";

interface ProductDetailPaginaProps {
  onVoegToe: (product: Product, aantal: number) => void;
}

function voorraadStatus(voorraad: number): {
  code: "op" | "beperkt" | "uit";
  className: string;
} {
  if (voorraad <= 0) return { code: "uit", className: "voorraad--uitverkocht" };
  if (voorraad < 50) return { code: "beperkt", className: "voorraad--beperkt" };
  return { code: "op", className: "voorraad--op-voorraad" };
}

function ProductDetailPagina({ onVoegToe }: ProductDetailPaginaProps) {
  const { t, tekst, formatEuro, categorie, eenheid } = useTaal();
  const { id } = useParams();
  const product = producten.find((p) => p.id === Number(id));

  const [aantal, setAantal] = useState(product ? product.minimumAfname : 1);

  // Korte bevestiging na het toevoegen (zelfde effect als op de productkaart).
  const [toegevoegd, setToegevoegd] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  if (!product) {
    return (
      <section className="pagina">
        <div className="lege-staat">
          <span className="lege-staat__icoon">🔍</span>
          <h2>{t("detail.nietgevonden")}</h2>
          <Link to="/producten" className="knop-pil">
            {t("home.banner.knop")}
          </Link>
        </div>
      </section>
    );
  }

  const status = voorraadStatus(product.voorraad);
  const uitverkocht = product.voorraad <= 0;
  const stap = product.minimumAfname;

  const handleToevoegen = () => {
    onVoegToe(product, aantal);
    setToegevoegd(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToegevoegd(false), 1400);
  };

  return (
    <section className="pagina">
      <Link to="/producten" className="detail__terug">
        {t("best.terug")}
      </Link>

      <div className="detail">
        <div
          className={`detail__media categorie--${product.categorie.toLowerCase()}`}
        >
          <span className="detail__media-label">
            {categorie(product.categorie)}
          </span>
        </div>

        <div className="detail__info">
          <span
            className={`product-card__badge categorie--${product.categorie.toLowerCase()}`}
          >
            {categorie(product.categorie)}
          </span>

          <h1 className="detail__naam">{tekst(product.naam)}</h1>
          <p className="detail__merk">{product.merk}</p>
          <p className="detail__beschrijving">{tekst(product.beschrijving)}</p>

          <div className="detail__prijs">
            {formatEuro(product.prijs)}
            <span className="detail__eenheid"> / {eenheid(product.eenheid)}</span>
            <span className="detail__btw">{t("kaart.exclbtw")}</span>
          </div>

          <div className={`detail__voorraad ${status.className}`}>
            <span className="voorraad__stip" />
            {t(`voorraad.${status.code}`)} · {t("detail.voorraad")}:{" "}
            {product.voorraad}
          </div>

          <p className="detail__minafname">
            {t("detail.minafname")}: {product.minimumAfname}{" "}
            {eenheid(product.eenheid)}
          </p>

          {!uitverkocht && (
            <div className="detail__bestellen">
              <div className="detail__aantal">
                <span className="detail__aantal-label">{t("detail.aantal")}</span>
                <div className="detail__stepper">
                  <button
                    type="button"
                    className="aantal-knop"
                    aria-label={t("aria.minder")}
                    disabled={aantal <= stap}
                    onClick={() => setAantal((a) => Math.max(stap, a - stap))}
                  >
                    −
                  </button>
                  <span className="aantal-waarde">{aantal}</span>
                  <button
                    type="button"
                    className="aantal-knop"
                    aria-label={t("aria.meer")}
                    onClick={() => setAantal((a) => a + stap)}
                  >
                    +
                  </button>
                </div>
              </div>

              <button
                type="button"
                className={`product-card__toevoegen${
                  toegevoegd ? " product-card__toevoegen--toegevoegd" : ""
                }`}
                onClick={handleToevoegen}
              >
                {toegevoegd ? t("knop.toegevoegd") : t("knop.voegtoe")}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default ProductDetailPagina;
