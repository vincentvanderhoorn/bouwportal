import React, { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Product } from "./data/producten";
import { WinkelwagenItem } from "./types";
import Navigatiebalk from "./components/Navigatiebalk";
import Footer from "./components/Footer";
import HomePage from "./pages/HomePage";
import ProductenPagina from "./pages/ProductenPagina";
import ProductDetailPagina from "./pages/ProductDetailPagina";
import WinkelwagenPagina from "./pages/WinkelwagenPagina";
import BestellingenPagina from "./pages/BestellingenPagina";
import InloggenPagina from "./pages/InloggenPagina";
import AdminPagina from "./pages/AdminPagina";

function App() {
  // De winkelwagen-state leeft op root-niveau en wordt als props doorgegeven.
  const [winkelwagen, setWinkelwagen] = useState<WinkelwagenItem[]>([]);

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

  const aantalArtikelen = winkelwagen.reduce(
    (som, item) => som + item.aantal,
    0
  );

  return (
    <div className="flex min-h-screen flex-col bg-surface-muted font-sans text-ink">
      <Navigatiebalk aantalArtikelen={aantalArtikelen} />

      <main className="flex-1">
        <Routes>
        <Route path="/" element={<HomePage onVoegToe={voegToe} />} />
        <Route
          path="/producten"
          element={<ProductenPagina onVoegToe={voegToe} />}
        />
        <Route
          path="/product/:id"
          element={<ProductDetailPagina onVoegToe={voegToe} />}
        />
        <Route
          path="/winkelwagen"
          element={
            <WinkelwagenPagina
              winkelwagen={winkelwagen}
              onVerwijder={verwijder}
              onUpdateAantal={updateAantal}
              onBestellingGeplaatst={maakLeeg}
            />
          }
        />
        <Route path="/bestellingen" element={<BestellingenPagina />} />
        <Route path="/inloggen" element={<InloggenPagina />} />
        <Route path="/admin" element={<AdminPagina />} />
        <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}

export default App;
