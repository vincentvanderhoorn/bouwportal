import React from "react";
import { WinkelwagenItem } from "../types";
import { useTaal } from "../i18n/LanguageContext";
import "./WinkelwagenPanel.css";

const BTW_TARIEF = 0.21;

interface WinkelwagenPanelProps {
  winkelwagen: WinkelwagenItem[];
  onVerwijder: (productId: number) => void;
  onUpdateAantal: (productId: number, nieuwAantal: number) => void;
  onNaarBestelling?: () => void;
}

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
    <div className="winkelwagen">
      <h2 className="winkelwagen__titel">{t("wagen.titel")}</h2>

      {winkelwagen.length === 0 ? (
        <div className="winkelwagen__leeg">
          <span className="winkelwagen__leeg-icoon">🛒</span>
          <p>{t("wagen.leeg")}</p>
          <span className="winkelwagen__leeg-hint">{t("wagen.leeghint")}</span>
        </div>
      ) : (
        <>
          <ul className="winkelwagen__lijst">
            {winkelwagen.map(({ product, aantal }) => {
              const opMinimum = aantal <= product.minimumAfname;
              return (
                <li key={product.id} className="winkelwagen__item">
                  <div className="winkelwagen__info">
                    <span className="winkelwagen__naam">
                      {tekst(product.naam)}
                    </span>
                    <span className="winkelwagen__prijs">
                      {formatEuro(product.prijs)} / {eenheid(product.eenheid)}
                    </span>
                  </div>

                  <div className="winkelwagen__aantal">
                    <button
                      type="button"
                      className="aantal-knop"
                      aria-label={t("aria.minder")}
                      disabled={opMinimum}
                      onClick={() =>
                        onUpdateAantal(
                          product.id,
                          aantal - product.minimumAfname
                        )
                      }
                    >
                      −
                    </button>
                    <span className="aantal-waarde">{aantal}</span>
                    <button
                      type="button"
                      className="aantal-knop"
                      aria-label={t("aria.meer")}
                      onClick={() =>
                        onUpdateAantal(
                          product.id,
                          aantal + product.minimumAfname
                        )
                      }
                    >
                      +
                    </button>
                  </div>

                  <div className="winkelwagen__regel-totaal">
                    {formatEuro(product.prijs * aantal)}
                  </div>

                  <button
                    type="button"
                    className="winkelwagen__verwijder"
                    aria-label={t("aria.verwijder")}
                    onClick={() => onVerwijder(product.id)}
                  >
                    ×
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="winkelwagen__totalen">
            <div className="totaal-regel">
              <span>{t("totaal.subtotaal")}</span>
              <span>{formatEuro(totaalExclBtw)}</span>
            </div>
            <div className="totaal-regel">
              <span>{t("totaal.btw")}</span>
              <span>{formatEuro(btwBedrag)}</span>
            </div>
            <div className="totaal-regel totaal-regel--eind">
              <span>{t("totaal.totaal")}</span>
              <span>{formatEuro(totaalInclBtw)}</span>
            </div>
          </div>

          {onNaarBestelling && (
            <button
              type="button"
              className="winkelwagen__bestellen"
              onClick={onNaarBestelling}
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
