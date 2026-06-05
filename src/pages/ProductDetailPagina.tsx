import React, { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Product } from "../data/producten";
import { useTaal } from "../i18n/LanguageContext";
import { useProducten } from "../hooks/useProducten";
import { categorieTint, voorraadStatus } from "../components/ProductCard";

interface ProductDetailPaginaProps {
  onVoegToe: (product: Product, aantal: number) => void;
}

const aantalKnop =
  "flex h-[30px] w-[30px] items-center justify-center rounded-full border border-border bg-white text-[17px] leading-none text-ink transition hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-35";

function ProductDetailPagina({ onVoegToe }: ProductDetailPaginaProps) {
  const { t, tekst, formatEuro, categorie, eenheid } = useTaal();
  const { producten, laden, fout } = useProducten();
  const { id } = useParams();
  const product = producten.find((p) => p.id === Number(id));

  const [aantal, setAantal] = useState(1);

  // Korte bevestiging na het toevoegen (zelfde effect als op de productkaart).
  const [toegevoegd, setToegevoegd] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Zet het startaantal op de minimumafname zodra het product geladen is.
  useEffect(() => {
    if (product) setAantal(product.minimumAfname);
  }, [product]);

  if (laden) {
    return (
      <section className="mx-auto max-w-[1280px] px-6 pt-10 pb-16">
        <p className="py-16 text-center text-[17px] tracking-tight text-ink-muted">
          {t("status.laden")}
        </p>
      </section>
    );
  }

  if (fout) {
    return (
      <section className="mx-auto max-w-[1280px] px-6 pt-10 pb-16">
        <p className="py-16 text-center text-[17px] tracking-tight text-error-text">
          {t("status.fout")}
        </p>
      </section>
    );
  }

  if (!product) {
    return (
      <section className="mx-auto max-w-[1280px] px-6 pt-10 pb-16">
        <div className="flex flex-col items-center gap-2.5 py-16 text-center">
          <span className="text-5xl">🔍</span>
          <h2 className="text-[22px] font-semibold tracking-tight text-ink">
            {t("detail.nietgevonden")}
          </h2>
          <Link
            to="/producten"
            className="mt-3 inline-block min-h-[44px] rounded-full bg-primary-600 px-[26px] py-3 text-[17px] text-white no-underline transition hover:bg-primary-700"
          >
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
    <section className="mx-auto max-w-[1280px] px-6 pt-10 pb-16">
      <Link
        to="/producten"
        className="mb-6 inline-block text-[17px] tracking-tight text-[#0066cc] no-underline hover:underline"
      >
        {t("best.terug")}
      </Link>

      <div className="grid grid-cols-2 items-start gap-10 max-[760px]:grid-cols-1 max-[760px]:gap-6">
        <div
          className={`flex min-h-[320px] items-center justify-center rounded-[18px] ${
            categorieTint[product.categorie]
          }`}
        >
          <span className="text-[28px] font-semibold tracking-tight">
            {categorie(product.categorie)}
          </span>
        </div>

        <div className="flex flex-col">
          <span
            className={`mb-4 self-start rounded-full px-3 py-1 text-xs font-medium ${
              categorieTint[product.categorie]
            }`}
          >
            {categorie(product.categorie)}
          </span>

          <h1 className="mb-1.5 font-display text-[34px] font-semibold leading-tight tracking-tight text-ink">
            {tekst(product.naam)}
          </h1>
          <p className="mb-5 text-[17px] text-ink-muted">{product.merk}</p>
          <p className="mb-6 text-[17px] leading-relaxed tracking-tight text-ink">
            {tekst(product.beschrijving)}
          </p>

          <div className="text-[30px] font-semibold tracking-tight text-ink">
            {formatEuro(product.prijs)}
            <span className="text-[17px] font-normal text-ink-muted">
              {" "}
              / {eenheid(product.eenheid)}
            </span>
            <span className="mt-0.5 block text-[13px] text-ink-subtle">
              {t("kaart.exclbtw")}
            </span>
          </div>

          <div
            className={`mb-1 mt-5 flex items-center gap-2 text-[15px] font-medium tracking-tight ${status.kleur}`}
          >
            <span className="h-2.5 w-2.5 rounded-full bg-current" />
            {t(`voorraad.${status.code}`)} · {t("detail.voorraad")}:{" "}
            {product.voorraad}
          </div>

          <p className="mb-6 text-sm text-ink-muted">
            {t("detail.minafname")}: {product.minimumAfname}{" "}
            {eenheid(product.eenheid)}
          </p>

          {!uitverkocht && (
            <div className="flex flex-wrap items-end gap-5">
              <div className="flex flex-col gap-2">
                <span className="text-[13px] text-ink-muted">
                  {t("detail.aantal")}
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    className={aantalKnop}
                    aria-label={t("aria.minder")}
                    disabled={aantal <= stap}
                    onClick={() => setAantal((a) => Math.max(stap, a - stap))}
                  >
                    −
                  </button>
                  <span className="min-w-[28px] text-center text-[15px] font-medium text-ink">
                    {aantal}
                  </span>
                  <button
                    type="button"
                    className={aantalKnop}
                    aria-label={t("aria.meer")}
                    onClick={() => setAantal((a) => a + stap)}
                  >
                    +
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={handleToevoegen}
                className={`inline-flex min-h-[44px] items-center justify-center rounded-full px-[26px] text-[17px] text-white transition active:scale-95 ${
                  toegevoegd ? "bg-success" : "bg-primary-600 hover:bg-primary-700"
                }`}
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
