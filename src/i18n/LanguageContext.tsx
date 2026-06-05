import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { Categorie, Vertaald } from "../data/producten";
import {
  Taal,
  LOCALES,
  vertalingen,
  categorieLabels,
  eenheidLabels,
} from "./translations";

interface TaalContextWaarde {
  taal: Taal;
  setTaal: (taal: Taal) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
  tekst: (veld: Vertaald) => string;
  formatEuro: (bedrag: number) => string;
  formatDatum: (iso: string) => string;
  categorie: (c: Categorie) => string;
  eenheid: (e: string) => string;
}

const TaalContext = createContext<TaalContextWaarde | null>(null);

const OPSLAG_SLEUTEL = "bouwportal.taal";

function isTaal(x: string | null): x is Taal {
  return x === "nl" || x === "en" || x === "it" || x === "de";
}

export function TaalProvider({ children }: { children: React.ReactNode }) {
  const [taal, setTaalState] = useState<Taal>(() => {
    const opgeslagen = localStorage.getItem(OPSLAG_SLEUTEL);
    return isTaal(opgeslagen) ? opgeslagen : "nl"; // standaard Nederlands
  });

  useEffect(() => {
    localStorage.setItem(OPSLAG_SLEUTEL, taal);
    document.documentElement.lang = taal;
  }, [taal]);

  const setTaal = useCallback((nieuw: Taal) => setTaalState(nieuw), []);

  const t = useCallback(
    (key: string, params?: Record<string, string | number>) => {
      let tekst = vertalingen[taal][key] ?? vertalingen.nl[key] ?? key;
      if (params) {
        for (const [k, v] of Object.entries(params)) {
          tekst = tekst.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
        }
      }
      return tekst;
    },
    [taal]
  );

  const formatEuro = useCallback(
    (bedrag: number) =>
      new Intl.NumberFormat(LOCALES[taal], {
        style: "currency",
        currency: "EUR",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(bedrag),
    [taal]
  );

  const tekst = useCallback((veld: Vertaald) => veld[taal], [taal]);

  const formatDatum = useCallback(
    (iso: string) =>
      new Intl.DateTimeFormat(LOCALES[taal], { dateStyle: "long" }).format(
        new Date(iso)
      ),
    [taal]
  );

  const categorie = useCallback(
    (c: Categorie) => categorieLabels[taal][c],
    [taal]
  );

  const eenheid = useCallback(
    (e: string) => eenheidLabels[taal][e] ?? e,
    [taal]
  );

  return (
    <TaalContext.Provider
      value={{ taal, setTaal, t, tekst, formatEuro, formatDatum, categorie, eenheid }}
    >
      {children}
    </TaalContext.Provider>
  );
}

export function useTaal() {
  const ctx = useContext(TaalContext);
  if (!ctx) {
    throw new Error("useTaal moet binnen een TaalProvider gebruikt worden.");
  }
  return ctx;
}
