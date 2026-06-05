import React from "react";
import { Link } from "react-router-dom";
import { useTaal } from "../i18n/LanguageContext";
import { useAuth } from "../auth/AuthContext";
import { useBestellingen } from "../hooks/useBestellingen";

const statusStijl: Record<string, string> = {
  nieuw: "bg-primary-50 text-primary-700",
  in_behandeling: "bg-warning-soft text-warning-text",
  geleverd: "bg-success-soft text-success-text",
  geannuleerd: "bg-error-soft text-error-text",
};

const sectie = "mx-auto max-w-[1280px] px-6 pt-10 pb-16";
const titel =
  "mb-6 font-display text-[40px] font-semibold leading-[1.05] tracking-tight text-ink max-[640px]:text-3xl";

function BestellingenPagina() {
  const { t, tekst, formatEuro, formatDatum } = useTaal();
  const { ingelogd, laden: authLaden } = useAuth();
  const { bestellingen, laden, fout } = useBestellingen();

  // Niet ingelogd? Vraag om in te loggen (orderhistorie is per gebruiker).
  if (!authLaden && !ingelogd) {
    return (
      <section className={sectie}>
        <h1 className={titel}>{t("bestellingen.titel")}</h1>
        <div className="flex flex-col items-center gap-2.5 py-16 text-center">
          <span className="text-5xl">🔒</span>
          <h2 className="text-[22px] font-semibold tracking-tight text-ink">
            {t("auth.login_orders")}
          </h2>
          <Link
            to="/inloggen"
            className="mt-1 inline-block min-h-[44px] rounded-full bg-primary-600 px-[26px] py-3 text-[17px] text-white no-underline transition hover:bg-primary-700"
          >
            {t("auth.inloggen")}
          </Link>
        </div>
      </section>
    );
  }

  if (laden || authLaden) {
    return (
      <section className={sectie}>
        <h1 className={titel}>{t("bestellingen.titel")}</h1>
        <p className="py-16 text-center text-[17px] tracking-tight text-ink-muted">
          {t("status.laden")}
        </p>
      </section>
    );
  }

  if (fout) {
    return (
      <section className={sectie}>
        <h1 className={titel}>{t("bestellingen.titel")}</h1>
        <p className="py-16 text-center text-[17px] tracking-tight text-error-text">
          {t("status.fout")}
        </p>
      </section>
    );
  }

  if (bestellingen.length === 0) {
    return (
      <section className={sectie}>
        <h1 className={titel}>{t("bestellingen.titel")}</h1>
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

  return (
    <section className={sectie}>
      <h1 className={titel}>{t("bestellingen.titel")}</h1>

      <div className="flex flex-col gap-4">
        {bestellingen.map((b) => (
          <article
            key={b.id}
            className="rounded-lg border border-border bg-surface p-5 shadow-[0_4px_16px_rgba(0,0,0,0.06)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <code className="text-[15px] font-semibold text-ink">
                  {b.ordernummer}
                </code>
                <span className="text-sm text-ink-muted">
                  {formatDatum(b.besteldatum)} · {b.bedrijfsnaam}
                </span>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  statusStijl[b.status] ?? "bg-surface-sunken text-ink-muted"
                }`}
              >
                {t(`orderstatus.${b.status}`)}
              </span>
            </div>

            <ul className="list-none py-3">
              {b.regels.map((r) => (
                <li
                  key={r.id}
                  className="flex justify-between gap-3 py-1 text-sm"
                >
                  <span className="text-ink">
                    {tekst(r.naam)}
                    <span className="text-ink-muted"> × {r.aantal}</span>
                  </span>
                  <span className="whitespace-nowrap font-medium text-ink">
                    {formatEuro(r.regeltotaal)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="flex justify-between border-t border-border pt-3 text-[15px] font-semibold text-ink">
              <span>{t("totaal.totaal")}</span>
              <span>{formatEuro(b.totaal)}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default BestellingenPagina;
