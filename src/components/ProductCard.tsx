import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Categorie, Product } from "../data/producten";
import { useTaal } from "../i18n/LanguageContext";

interface ProductCardProps {
  product: Product;
  onVoegToe: (product: Product, aantal: number) => void;
}

// Gedempte categorie-tint (achtergrond + tekst); gebruikt door homepage & detail.
export const categorieTint: Record<Categorie, string> = {
  Cement: "bg-[#f0f0f2] text-[#515154]",
  Hout: "bg-[#fbf0e6] text-[#a85b1a]",
  Staal: "bg-[#e8f1fd] text-[#0067c5]",
  Afwerking: "bg-[#f1ebfb] text-[#6b34c9]",
  Gereedschap: "bg-[#fdeaea] text-[#c5302a]",
};

type VoorraadCode = "op" | "beperkt" | "uit";

export function voorraadStatus(voorraad: number): {
  code: VoorraadCode;
  kleur: string;
} {
  if (voorraad <= 0) return { code: "uit", kleur: "text-error-text" };
  if (voorraad < 50) return { code: "beperkt", kleur: "text-warning-text" };
  return { code: "op", kleur: "text-success-text" };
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
    <article className="flex h-full w-full flex-col rounded-lg border border-border/70 bg-surface shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-lg">
      <div className="flex flex-1 flex-col p-5">
        {/* Categorie-badge linksboven, primaire kleur */}
        <span className="mb-3 inline-flex self-start rounded-md bg-primary-600 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-ink-invert">
          {categorie(product.categorie)}
        </span>

        {/* Productnaam, max 2 regels */}
        <h2 className="mb-1 text-[15px] font-semibold leading-snug tracking-tight text-ink">
          <Link
            to={`/product/${product.id}`}
            className="line-clamp-2 min-h-[2.6em] text-ink no-underline transition-colors hover:text-primary-600"
          >
            {tekst(product.naam)}
          </Link>
        </h2>

        {/* Merk */}
        <p className="mb-4 text-[13px] text-ink-subtle">{product.merk}</p>

        {/* Prijsblok onderaan uitgelijnd */}
        <div className="mt-auto">
          <div className="flex items-baseline gap-1.5">
            <span className="text-[26px] font-bold leading-none tracking-tight text-ink">
              {formatEuro(product.prijs)}
            </span>
            <span className="text-xs font-medium text-ink-subtle">
              {t("kaart.exclbtw")}
            </span>
          </div>
          <p className="mt-1 text-[13px] text-ink-muted">
            {t("kaart.per")} {eenheid(product.eenheid)}
          </p>

          {/* Voorraadindicator */}
          <div
            className={`mt-3 flex items-center gap-2 text-[13px] font-medium ${status.kleur}`}
          >
            <span className="h-2 w-2 rounded-full bg-current" />
            {t(`voorraad.${status.code}`)}
          </div>
        </div>
      </div>

      {/* Vol-breedte toevoeg-knop */}
      <div className="p-5 pt-0">
        <button
          type="button"
          disabled={uitverkocht}
          onClick={handleToevoegen}
          className={`inline-flex h-11 w-full items-center justify-center rounded-lg text-[15px] font-semibold text-ink-invert transition active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-surface-sunken disabled:text-ink-subtle ${
            toegevoegd ? "bg-success" : "bg-primary-600 hover:bg-primary-700"
          }`}
        >
          {toegevoegd ? t("knop.toegevoegd") : t("knop.voegtoe")}
        </button>
      </div>
    </article>
  );
}

export default ProductCard;
