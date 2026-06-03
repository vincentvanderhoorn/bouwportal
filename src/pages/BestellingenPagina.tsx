import React from "react";
import { Link } from "react-router-dom";
import { useTaal } from "../i18n/LanguageContext";
import "./pages.css";

function BestellingenPagina() {
  const { t } = useTaal();

  return (
    <section className="pagina">
      <h1 className="pagina__titel">{t("bestellingen.titel")}</h1>
      <div className="lege-staat">
        <span className="lege-staat__icoon">📦</span>
        <h2>{t("bestellingen.leeg")}</h2>
        <p>{t("bestellingen.leeghint")}</p>
        <Link to="/producten" className="knop-pil">
          {t("home.banner.knop")}
        </Link>
      </div>
    </section>
  );
}

export default BestellingenPagina;
