import React from "react";
import { Product } from "../data/producten";
import { useTaal } from "../i18n/LanguageContext";
import ProductLijst from "../components/ProductLijst";
import "./pages.css";

interface ProductenPaginaProps {
  onVoegToe: (product: Product, aantal: number) => void;
}

function ProductenPagina({ onVoegToe }: ProductenPaginaProps) {
  const { t } = useTaal();

  return (
    <section className="pagina">
      <h1 className="pagina__titel">{t("producten.titel")}</h1>
      <ProductLijst onVoegToe={onVoegToe} />
    </section>
  );
}

export default ProductenPagina;
