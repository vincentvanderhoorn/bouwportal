import React from "react";
import { Product } from "../data/producten";
import { useTaal } from "../i18n/LanguageContext";
import ProductLijst from "../components/ProductLijst";

interface ProductenPaginaProps {
  onVoegToe: (product: Product, aantal: number) => void;
}

function ProductenPagina({ onVoegToe }: ProductenPaginaProps) {
  const { t } = useTaal();

  return (
    <section className="mx-auto max-w-[1280px] px-6 pt-10 pb-16">
      <h1 className="mb-6 font-display text-[40px] font-semibold leading-[1.05] tracking-tight text-ink max-[640px]:text-3xl">
        {t("producten.titel")}
      </h1>
      <ProductLijst onVoegToe={onVoegToe} />
    </section>
  );
}

export default ProductenPagina;
