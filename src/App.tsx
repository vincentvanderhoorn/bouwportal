import React, { useState } from "react";
import { producten, Product } from "./data/producten";
import { WinkelwagenItem } from "./types";
import { useTaal } from "./i18n/LanguageContext";
import ProductLijst from "./components/ProductLijst";
import WinkelwagenPanel from "./components/WinkelwagenPanel";
import Bestelformulier from "./components/Bestelformulier";
import LanguageSwitcher from "./components/LanguageSwitcher";
import "./App.css";

function App() {
  const { t } = useTaal();
  const [winkelwagen, setWinkelwagen] = useState<WinkelwagenItem[]>([]);
  const [bestellen, setBestellen] = useState(false);

  // Voegt een product toe; zit het er al in, dan verhoogt het aantal.
  const voegToe = (product: Product, aantal: number) => {
    setWinkelwagen((huidige) => {
      const bestaand = huidige.find((item) => item.product.id === product.id);
      if (bestaand) {
        return huidige.map((item) =>
          item.product.id === product.id
            ? { ...item, aantal: item.aantal + aantal }
            : item
        );
      }
      return [...huidige, { product, aantal }];
    });
  };

  // Verwijdert een product volledig uit de winkelwagen.
  const verwijder = (productId: number) => {
    setWinkelwagen((huidige) =>
      huidige.filter((item) => item.product.id !== productId)
    );
  };

  // Zet het aantal op een nieuwe waarde; bij 0 of minder wordt het verwijderd.
  const updateAantal = (productId: number, nieuwAantal: number) => {
    if (nieuwAantal <= 0) {
      verwijder(productId);
      return;
    }
    setWinkelwagen((huidige) =>
      huidige.map((item) =>
        item.product.id === productId ? { ...item, aantal: nieuwAantal } : item
      )
    );
  };

  // Maakt de winkelwagen leeg (na het plaatsen van een bestelling).
  const maakLeeg = () => setWinkelwagen([]);

  // Aantal artikelen voor de teller in de header.
  const aantalArtikelen = winkelwagen.reduce(
    (som, item) => som + item.aantal,
    0
  );

  return (
    <div className="App">
      <header className="app-header">
        <div>
          <h1>Bouwportal</h1>
          <p>{t("header.subtitel", { n: producten.length })}</p>
        </div>
        <div className="app-header__rechts">
          <LanguageSwitcher />
          <div className="app-header__mandje">
            🛒 {t("header.artikelen", { n: aantalArtikelen })}
          </div>
        </div>
      </header>

      {bestellen ? (
        <Bestelformulier
          winkelwagen={winkelwagen}
          onTerug={() => setBestellen(false)}
          onBestellingGeplaatst={maakLeeg}
        />
      ) : (
        <>
          <section className="app-hero">
            <h2 className="app-hero__titel">{t("hero.titel")}</h2>
            <p className="app-hero__subtitel">{t("hero.subtitel")}</p>
          </section>

          <div className="app-layout">
            <main className="app-layout__producten">
              <ProductLijst onVoegToe={voegToe} />
            </main>
            <aside className="app-layout__winkelwagen">
              <WinkelwagenPanel
                winkelwagen={winkelwagen}
                onVerwijder={verwijder}
                onUpdateAantal={updateAantal}
                onNaarBestelling={() => setBestellen(true)}
              />
            </aside>
          </div>
        </>
      )}
    </div>
  );
}

export default App;
