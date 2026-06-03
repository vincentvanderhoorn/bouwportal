import React from "react";
import { useTaal } from "../i18n/LanguageContext";
import { TALEN, Taal } from "../i18n/translations";

function LanguageSwitcher() {
  const { taal, setTaal } = useTaal();

  return (
    <select
      className="cursor-pointer rounded-full border border-border bg-white px-3.5 py-1.5 text-sm tracking-tight text-ink outline-none transition hover:border-border-strong focus:border-primary-600 focus:ring-4 focus:ring-primary-600/25"
      value={taal}
      onChange={(e) => setTaal(e.target.value as Taal)}
      aria-label="Taal / Language"
    >
      {TALEN.map((optie) => (
        <option key={optie.code} value={optie.code}>
          {optie.vlag} {optie.label}
        </option>
      ))}
    </select>
  );
}

export default LanguageSwitcher;
