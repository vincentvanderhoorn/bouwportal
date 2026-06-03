import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { WinkelwagenItem } from "../types";
import { useTaal } from "../i18n/LanguageContext";
import WinkelwagenPanel from "../components/WinkelwagenPanel";
import Bestelformulier from "../components/Bestelformulier";
import "./pages.css";
import "./WinkelwagenPagina.css";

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
    <section className="pagina">
      <h1 className="pagina__titel">{t("winkelwagen.titel")}</h1>

      {winkelwagen.length === 0 ? (
        <div className="lege-staat">
          <span className="lege-staat__icoon">🛒</span>
          <h2>{t("wagen.leeg")}</h2>
          <Link to="/producten" className="knop-pil">
            {t("home.banner.knop")}
          </Link>
        </div>
      ) : (
        <div className="winkelwagen-pagina">
          <div className="winkelwagen-pagina__wagen">
            <WinkelwagenPanel
              winkelwagen={winkelwagen}
              onVerwijder={onVerwijder}
              onUpdateAantal={onUpdateAantal}
            />
          </div>
          <div className="winkelwagen-pagina__formulier">
            <Bestelformulier
              winkelwagen={winkelwagen}
              onTerug={() => navigate("/producten")}
              onBestellingGeplaatst={onBestellingGeplaatst}
              toonOverzicht={false}
              toonTerug={false}
            />
          </div>
        </div>
      )}
    </section>
  );
}

export default WinkelwagenPagina;
