import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTaal } from "../i18n/LanguageContext";
import { useAuth } from "../auth/AuthContext";
import { useBestellingen } from "../hooks/useBestellingen";
import { Bestelling, updateBestellingStatus } from "../data/bestellingenApi";

const STATUSSEN = ["nieuw", "in_behandeling", "geleverd", "geannuleerd"];

const sectie = "mx-auto max-w-[1280px] px-6 pt-10 pb-16";
const titel =
  "mb-6 font-display text-[40px] font-semibold leading-[1.05] tracking-tight text-ink max-[640px]:text-3xl";

function AdminPagina() {
  const { t, formatEuro, formatDatum } = useTaal();
  const { ingelogd, isAdmin, laden: authLaden } = useAuth();
  const { bestellingen, laden, fout } = useBestellingen();

  const [orders, setOrders] = useState<Bestelling[]>([]);
  useEffect(() => setOrders(bestellingen), [bestellingen]);

  const wijzigStatus = async (id: string, status: string) => {
    const vorige = orders;
    setOrders((os) => os.map((o) => (o.id === id ? { ...o, status } : o)));
    try {
      await updateBestellingStatus(id, status);
    } catch {
      setOrders(vorige); // terugdraaien bij fout
    }
  };

  if (authLaden) {
    return (
      <section className={sectie}>
        <h1 className={titel}>{t("admin.titel")}</h1>
        <p className="py-16 text-center text-[17px] text-ink-muted">
          {t("status.laden")}
        </p>
      </section>
    );
  }

  if (!ingelogd || !isAdmin) {
    return (
      <section className={sectie}>
        <h1 className={titel}>{t("admin.titel")}</h1>
        <div className="flex flex-col items-center gap-2.5 py-16 text-center">
          <span className="text-5xl">🔒</span>
          <h2 className="text-[22px] font-semibold tracking-tight text-ink">
            {ingelogd ? t("admin.geen_toegang") : t("auth.login_orders")}
          </h2>
          {!ingelogd && (
            <Link
              to="/inloggen"
              className="mt-1 inline-block min-h-[44px] rounded-full bg-primary-600 px-[26px] py-3 text-[17px] text-white no-underline transition hover:bg-primary-700"
            >
              {t("auth.inloggen")}
            </Link>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className={sectie}>
      <h1 className={titel}>{t("admin.titel")}</h1>

      {laden ? (
        <p className="py-16 text-center text-[17px] text-ink-muted">
          {t("status.laden")}
        </p>
      ) : fout ? (
        <p className="py-16 text-center text-[17px] text-error-text">
          {t("status.fout")}
        </p>
      ) : orders.length === 0 ? (
        <p className="py-16 text-center text-[17px] text-ink-muted">
          {t("admin.geen_orders")}
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {orders.map((b) => (
            <article
              key={b.id}
              className="flex flex-wrap items-center gap-4 rounded-lg border border-border bg-surface p-4 shadow-[0_4px_16px_rgba(0,0,0,0.06)]"
            >
              <div className="min-w-[160px]">
                <code className="text-[15px] font-semibold text-ink">
                  {b.ordernummer}
                </code>
                <div className="text-xs text-ink-subtle">
                  {formatDatum(b.besteldatum)}
                </div>
              </div>

              <div className="min-w-[200px] flex-1">
                <div className="text-[15px] font-medium text-ink">
                  {b.bedrijfsnaam}
                </div>
                <div className="text-xs text-ink-muted">
                  {b.contactpersoon} · {b.email} · {b.plaats}
                </div>
              </div>

              <div className="text-[15px] font-semibold text-ink">
                {formatEuro(b.totaal)}
              </div>

              <select
                value={b.status}
                onChange={(e) => wijzigStatus(b.id, e.target.value)}
                className="cursor-pointer rounded-lg border border-border bg-white px-3 py-2 text-sm text-ink outline-none focus:border-primary-600 focus:ring-4 focus:ring-primary-600/25"
              >
                {STATUSSEN.map((s) => (
                  <option key={s} value={s}>
                    {t(`orderstatus.${s}`)}
                  </option>
                ))}
              </select>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default AdminPagina;
