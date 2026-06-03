import React from "react";
import { Link } from "react-router-dom";
import { useTaal } from "../i18n/LanguageContext";

function BestellingenPagina() {
  const { t } = useTaal();

  return (
    <section className="mx-auto max-w-[1280px] px-6 pt-10 pb-16">
      <h1 className="mb-6 font-display text-[40px] font-semibold leading-[1.05] tracking-tight text-ink max-[640px]:text-3xl">
        {t("bestellingen.titel")}
      </h1>
      <div className="flex flex-col items-center gap-2.5 py-16 text-center">
        <span className="text-5xl">📦</span>
        <h2 className="text-[22px] font-semibold tracking-tight text-ink">
          {t("bestellingen.leeg")}
        </h2>
        <p className="text-base text-ink-muted">{t("bestellingen.leeghint")}</p>
        <Link
          to="/producten"
          className="mt-1 inline-block min-h-[44px] rounded-full bg-primary-600 px-[26px] py-3 text-[17px] text-white no-underline transition hover:bg-primary-700"
        >
          {t("home.banner.knop")}
        </Link>
      </div>
    </section>
  );
}

export default BestellingenPagina;
