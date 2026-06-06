import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { WinkelwagenItem } from "../types";
import { useTaal } from "../i18n/LanguageContext";
import { useAuth } from "../auth/AuthContext";
import WinkelwagenPanel from "../components/WinkelwagenPanel";
import Bestelformulier from "../components/Bestelformulier";

interface WinkelwagenPaginaProps {
  winkelwagen: WinkelwagenItem[];
  onVerwijder: (productId: number) => void;
  onUpdateAantal: (productId: number, nieuwAantal: number) => void;
  onBestellingGeplaatst: () => void;
}

interface GeplaatsteBestelling {
  ordernummer: string;
  email: string;
}

function WinkelwagenPagina({
  winkelwagen,
  onVerwijder,
  onUpdateAantal,
  onBestellingGeplaatst,
}: WinkelwagenPaginaProps) {
  const { t } = useTaal();
  const { ingelogd } = useAuth();
  const navigate = useNavigate();
  const [geplaatst, setGeplaatst] = useState<GeplaatsteBestelling | null>(null);

  const handleGeplaatst = (ordernummer: string, email: string) => {
    setGeplaatst({ ordernummer, email });
    onBestellingGeplaatst(); // maakt de winkelwagen leeg in App
  };

  // Bevestiging (blijft staan, ook al is de winkelwagen nu leeg).
  if (geplaatst) {
    return (
      <section className="mx-auto max-w-[1280px] px-6 pt-10 pb-16">
        <div className="mx-auto my-6 max-w-[560px] rounded-[28px] bg-white p-12 text-center shadow-[0_4px_24px_rgba(0,0,0,0.08)]">
          <span className="mb-6 inline-flex h-16 w-16 items-center justify-center rounded-full bg-success text-[32px] font-semibold text-white">
            ✓
          </span>
          <h2 className="mb-3 text-[32px] font-semibold tracking-tight text-ink">
            {t("bevest.titel")}
          </h2>
          <p
            className="mb-7 text-[17px] leading-relaxed tracking-tight text-ink-muted"
            dangerouslySetInnerHTML={{
              __html: t("bevest.tekst", {
                email: `<strong>${geplaatst.email}</strong>`,
              }),
            }}
          />
          <div className="mb-8 flex flex-col gap-1.5 rounded-[18px] bg-surface-muted p-5">
            <span className="text-xs font-normal uppercase tracking-wider text-ink-muted">
              {t("bevest.ordernummer")}
            </span>
            <code className="break-all text-[17px] font-medium text-ink">
              {geplaatst.ordernummer}
            </code>
          </div>
          <Link
            to="/producten"
            className="inline-block min-h-[44px] rounded-full bg-primary-600 px-[26px] py-3 text-[17px] text-white no-underline transition hover:bg-primary-700"
          >
            {t("bevest.verder")}
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-[1280px] px-6 pt-10 pb-16">
      <h1 className="mb-6 font-display text-[40px] font-semibold leading-[1.05] tracking-tight text-ink max-[640px]:text-3xl">
        {t("winkelwagen.titel")}
      </h1>

      {winkelwagen.length === 0 ? (
        <div className="flex flex-col items-center gap-2.5 py-16 text-center">
          <span className="text-5xl">🛒</span>
          <h2 className="text-[22px] font-semibold tracking-tight text-ink">
            {t("wagen.leeg")}
          </h2>
          <Link
            to="/producten"
            className="mt-3 inline-block min-h-[44px] rounded-full bg-primary-600 px-[26px] py-3 text-[17px] text-white no-underline transition hover:bg-primary-700"
          >
            {t("home.banner.knop")}
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
          <div className="w-full lg:w-[360px] lg:shrink-0">
            <WinkelwagenPanel
              winkelwagen={winkelwagen}
              onVerwijder={onVerwijder}
              onUpdateAantal={onUpdateAantal}
            />
          </div>
          <div className="w-full lg:flex-1">
            {ingelogd ? (
              <Bestelformulier
                winkelwagen={winkelwagen}
                onTerug={() => navigate("/producten")}
                onGeplaatst={handleGeplaatst}
                toonOverzicht={false}
                toonTerug={false}
              />
            ) : (
              <div className="rounded-[18px] bg-surface p-8 text-center shadow-[0_4px_16px_rgba(0,0,0,0.06)]">
                <p className="mb-4 text-[17px] tracking-tight text-ink">
                  {t("auth.login_bestellen")}
                </p>
                <Link
                  to="/inloggen"
                  className="inline-block min-h-[44px] rounded-full bg-primary-600 px-[26px] py-3 text-[17px] text-white no-underline transition hover:bg-primary-700"
                >
                  {t("auth.inloggen")}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default WinkelwagenPagina;
