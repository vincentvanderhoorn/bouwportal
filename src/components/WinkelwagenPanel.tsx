import React from "react";
import { WinkelwagenItem } from "../types";
import { useTaal } from "../i18n/LanguageContext";

const BTW_TARIEF = 0.21;

interface WinkelwagenPanelProps {
  winkelwagen: WinkelwagenItem[];
  onVerwijder: (productId: number) => void;
  onUpdateAantal: (productId: number, nieuwAantal: number) => void;
  onNaarBestelling?: () => void;
}

const aantalKnop =
  "flex h-[30px] w-[30px] items-center justify-center rounded-full border border-border bg-white text-[17px] leading-none text-ink transition hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-35";

function WinkelwagenPanel({
  winkelwagen,
  onVerwijder,
  onUpdateAantal,
  onNaarBestelling,
}: WinkelwagenPanelProps) {
  const { t, tekst, formatEuro, eenheid } = useTaal();

  const totaalExclBtw = winkelwagen.reduce(
    (som, item) => som + item.product.prijs * item.aantal,
    0
  );
  const btwBedrag = totaalExclBtw * BTW_TARIEF;
  const totaalInclBtw = totaalExclBtw + btwBedrag;

  return (
    <div className="lg:sticky lg:top-20 rounded-[18px] bg-white p-7 shadow-[0_4px_16px_rgba(0,0,0,0.06)]">
      <h2 className="mb-5 text-2xl font-semibold tracking-tight text-ink">
        {t("wagen.titel")}
      </h2>

      {winkelwagen.length === 0 ? (
        <div className="flex flex-col items-center gap-1.5 px-2 py-8 text-center text-sm text-ink-muted">
          <span className="text-4xl">🛒</span>
          <p className="text-base font-medium text-ink">{t("wagen.leeg")}</p>
          <span className="text-[13px] text-ink-subtle">{t("wagen.leeghint")}</span>
        </div>
      ) : (
        <>
          <ul className="mb-5 list-none p-0">
            {winkelwagen.map(({ product, aantal }) => {
              const opMinimum = aantal <= product.minimumAfname;
              return (
                <li
                  key={product.id}
                  className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2.5 border-b border-border py-4"
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[15px] font-medium tracking-tight text-ink">
                      {tekst(product.naam)}
                    </span>
                    <span className="text-[13px] text-ink-muted">
                      {formatEuro(product.prijs)} / {eenheid(product.eenheid)}
                    </span>
                  </div>

                  <button
                    type="button"
                    aria-label={t("aria.verwijder")}
                    onClick={() => onVerwijder(product.id)}
                    className="col-start-2 row-start-1 justify-self-end rounded-full text-xl leading-none text-ink-subtle transition hover:text-error-text"
                  >
                    ×
                  </button>

                  <div className="col-start-1 row-start-2 flex items-center gap-2.5">
                    <button
                      type="button"
                      className={aantalKnop}
                      aria-label={t("aria.minder")}
                      disabled={opMinimum}
                      onClick={() =>
                        onUpdateAantal(product.id, aantal - product.minimumAfname)
                      }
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
                      onClick={() =>
                        onUpdateAantal(product.id, aantal + product.minimumAfname)
                      }
                    >
                      +
                    </button>
                  </div>

                  <div className="col-start-2 row-start-2 justify-self-end text-[15px] font-medium text-ink">
                    {formatEuro(product.prijs * aantal)}
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="pt-4">
            <div className="mb-2 flex justify-between text-[15px] tracking-tight text-ink-muted">
              <span>{t("totaal.subtotaal")}</span>
              <span>{formatEuro(totaalExclBtw)}</span>
            </div>
            <div className="mb-2 flex justify-between text-[15px] tracking-tight text-ink-muted">
              <span>{t("totaal.btw")}</span>
              <span>{formatEuro(btwBedrag)}</span>
            </div>
            <div className="mt-3 flex justify-between border-t border-border pt-4 text-[21px] font-semibold text-ink">
              <span>{t("totaal.totaal")}</span>
              <span>{formatEuro(totaalInclBtw)}</span>
            </div>
          </div>

          {onNaarBestelling && (
            <button
              type="button"
              onClick={onNaarBestelling}
              className="mt-5 min-h-[44px] w-full rounded-full bg-primary-600 py-3 text-[17px] text-white transition hover:bg-primary-700"
            >
              {t("wagen.bestellen")}
            </button>
          )}
        </>
      )}
    </div>
  );
}

export default WinkelwagenPanel;
