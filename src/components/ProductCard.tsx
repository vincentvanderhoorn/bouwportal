import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Categorie, Product } from "../data/producten";
import { useTaal } from "../i18n/LanguageContext";

interface ProductCardProps {
  product: Product;
  onVoegToe: (product: Product, aantal: number) => void;
}

// Gedempte categorie-tint (achtergrond + tekst) per categorie.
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
    <div className="flex w-full flex-col rounded-[18px] bg-white p-6 shadow-[0_4px_16px_rgba(0,0,0,0.06)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(0,0,0,0.12)]">
      <span
        className={`mb-4 self-start rounded-full px-3 py-1 text-xs font-medium ${
          categorieTint[product.categorie]
        }`}
      >
        {categorie(product.categorie)}
      </span>

      <h2 className="mb-1 text-[19px] font-semibold leading-tight tracking-tight text-ink">
        <Link
          to={`/product/${product.id}`}
          className="text-ink no-underline hover:text-brand"
        >
          {tekst(product.naam)}
        </Link>
      </h2>
      <p className="mb-2.5 text-[15px] tracking-tight text-ink-muted">
        {product.merk}
      </p>
      <p className="mb-[18px] text-sm leading-snug tracking-tight text-ink-muted">
        {tekst(product.beschrijving)}
      </p>

      <div className="text-2xl font-semibold tracking-tight text-ink">
        {formatEuro(product.prijs)}
        <span className="text-[15px] font-normal text-ink-muted">
          {" "}
          / {eenheid(product.eenheid)}
        </span>
        <span className="mt-0.5 block text-xs text-ink-subtle">
          {t("kaart.exclbtw")}
        </span>
      </div>

      <div
        className={`my-[18px] flex items-center gap-2 text-sm font-medium tracking-tight ${status.kleur}`}
      >
        <span className="h-2.5 w-2.5 rounded-full bg-current" />
        {t(`voorraad.${status.code}`)}
      </div>

      <button
        type="button"
        disabled={uitverkocht}
        onClick={handleToevoegen}
        className={`mt-auto inline-flex min-h-[44px] items-center justify-center rounded-full px-6 text-base text-white transition active:scale-95 disabled:cursor-not-allowed disabled:bg-[#e8e8ed] disabled:text-[#aeaeb2] ${
          toegevoegd ? "bg-success" : "bg-primary-600 hover:bg-primary-700"
        }`}
      >
        {toegevoegd ? t("knop.toegevoegd") : t("knop.voegtoe")}
      </button>
    </div>
  );
}

export default ProductCard;
