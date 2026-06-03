import React from "react";
import { Link, NavLink } from "react-router-dom";
import { useTaal } from "../i18n/LanguageContext";
import LanguageSwitcher from "./LanguageSwitcher";
import "./Navigatiebalk.css";

interface NavigatiebalkProps {
  aantalArtikelen: number;
}

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  "nav-link" + (isActive ? " nav-link--actief" : "");

function Navigatiebalk({ aantalArtikelen }: NavigatiebalkProps) {
  const { t } = useTaal();

  return (
    <header className="navbalk">
      <Link to="/" className="navbalk__merk">
        Bouwportal
      </Link>

      <nav className="navbalk__links">
        <NavLink to="/" end className={navLinkClass}>
          {t("nav.home")}
        </NavLink>
        <NavLink to="/producten" className={navLinkClass}>
          {t("nav.producten")}
        </NavLink>
        <NavLink to="/bestellingen" className={navLinkClass}>
          {t("nav.bestellingen")}
        </NavLink>
      </nav>

      <div className="navbalk__rechts">
        <LanguageSwitcher />
        <NavLink
          to="/winkelwagen"
          className="navbalk__wagen"
          aria-label={t("wagen.titel")}
        >
          <span className="navbalk__wagen-icoon">🛒</span>
          {aantalArtikelen > 0 && (
            <span className="navbalk__badge">{aantalArtikelen}</span>
          )}
        </NavLink>
      </div>
    </header>
  );
}

export default Navigatiebalk;
