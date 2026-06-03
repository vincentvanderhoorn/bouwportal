import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { WinkelwagenItem } from "../types";
import { useTaal } from "../i18n/LanguageContext";
import WinkelwagenPanel from "../components/WinkelwagenPanel";
import Bestelformulier from "../components/Bestelformulier";

interface WinkelwagenPaginaProps {
  winkelwagen: WinkelwagenItem[];
  onVerwijder: (productId: number) => void;
  onUpdateAantal: (productId: number, nieuwAantal: number) => void;
  onBestellingGeplaatst: () => void;
}

function WinkelwagenPagina({
  winkelwagen,
  onVerwijder,
  onUpdateAantal,
  onBestellingGeplaatst,
}: WinkelwagenPaginaProps) {
  const { t } = useTaal();
  const navigate = useNavigate();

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
        <div className="grid grid-cols-[360px_1fr] items-start gap-8 max-[860px]:grid-cols-1">
          <WinkelwagenPanel
            winkelwagen={winkelwagen}
            onVerwijder={onVerwijder}
            onUpdateAantal={onUpdateAantal}
          />
          <Bestelformulier
            winkelwagen={winkelwagen}
            onTerug={() => navigate("/producten")}
            onBestellingGeplaatst={onBestellingGeplaatst}
            toonOverzicht={false}
            toonTerug={false}
          />
        </div>
      )}
    </section>
  );
}

export default WinkelwagenPagina;
