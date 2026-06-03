import React from "react";
import { useTaal } from "../i18n/LanguageContext";
import { TALEN, Taal } from "../i18n/translations";
import "./LanguageSwitcher.css";

function LanguageSwitcher() {
  const { taal, setTaal } = useTaal();

  return (
    <select
      className="taal-kiezer"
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
