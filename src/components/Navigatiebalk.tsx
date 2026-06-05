import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useTaal } from "../i18n/LanguageContext";
import { useAuth } from "../auth/AuthContext";
import LanguageSwitcher from "./LanguageSwitcher";

interface NavigatiebalkProps {
  aantalArtikelen: number;
}

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  "rounded-md px-3 py-2 text-[15px] font-medium tracking-tight transition " +
  (isActive ? "text-primary-600" : "text-ink hover:text-primary-600");

const icoonKnop =
  "flex h-10 w-10 items-center justify-center rounded-full text-ink transition hover:bg-surface-sunken";

const ZoekIcoon = (
  <svg
    viewBox="0 0 24 24"
    className="h-5 w-5"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="11" cy="11" r="7" />
    <path d="m21 21-4.3-4.3" />
  </svg>
);

const WagenIcoon = (
  <svg
    viewBox="0 0 24 24"
    className="h-5 w-5"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
  </svg>
);

const MenuIcoon = (
  <svg
    viewBox="0 0 24 24"
    className="h-6 w-6"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d="M3.75 6.75h16.5M3.75 12h16.5M3.75 17.25h16.5" />
  </svg>
);

const SluitIcoon = (
  <svg
    viewBox="0 0 24 24"
    className="h-6 w-6"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d="M6 18 18 6M6 6l12 12" />
  </svg>
);

function Navigatiebalk({ aantalArtikelen }: NavigatiebalkProps) {
  const { t } = useTaal();
  const { ingelogd, isAdmin, uitloggen } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const sluit = () => setMenuOpen(false);

  const handleUitloggen = async () => {
    sluit();
    await uitloggen();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center gap-6 px-6">
        {/* Logo */}
        <Link
          to="/"
          onClick={sluit}
          className="flex items-center gap-2 font-display text-xl font-bold tracking-tight text-ink no-underline"
        >
          <span aria-hidden="true">⛑️</span> BouwPortal
        </Link>

        {/* Midden-navigatie (desktop) */}
        <nav className="ml-4 hidden items-center gap-1 md:flex">
          <NavLink to="/producten" className={navLinkClass}>
            {t("nav.catalogus")}
          </NavLink>
          <NavLink to="/bestellingen" className={navLinkClass}>
            {t("nav.bestellingen")}
          </NavLink>
          {isAdmin && (
            <NavLink to="/admin" className={navLinkClass}>
              {t("nav.admin")}
            </NavLink>
          )}
        </nav>

        {/* Rechts: zoeken, winkelwagen, taal, hamburger */}
        <div className="ml-auto flex items-center gap-1">
          <Link
            to="/producten"
            aria-label={t("lijst.zoeken")}
            className={icoonKnop}
          >
            {ZoekIcoon}
          </Link>

          <NavLink
            to="/winkelwagen"
            aria-label={t("wagen.titel")}
            className={`relative ${icoonKnop}`}
          >
            {WagenIcoon}
            {aantalArtikelen > 0 && (
              <span className="absolute -right-0.5 -top-0.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-error px-1.5 text-[11px] font-semibold text-white">
                {aantalArtikelen}
              </span>
            )}
          </NavLink>

          {ingelogd ? (
            <button
              type="button"
              onClick={handleUitloggen}
              className="ml-1.5 hidden rounded-full border border-border px-4 py-2 text-[15px] font-medium tracking-tight text-ink transition hover:border-border-strong md:block"
            >
              {t("nav.uitloggen")}
            </button>
          ) : (
            <NavLink
              to="/inloggen"
              className="ml-1.5 hidden rounded-full border border-border px-4 py-2 text-[15px] font-medium tracking-tight text-ink no-underline transition hover:border-border-strong md:block"
            >
              {t("nav.inloggen")}
            </NavLink>
          )}

          <div className="ml-1.5 hidden md:block">
            <LanguageSwitcher />
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Menu"
            aria-expanded={menuOpen}
            className={`${icoonKnop} md:hidden`}
          >
            {menuOpen ? SluitIcoon : MenuIcoon}
          </button>
        </div>
      </div>

      {/* Mobiel uitklapmenu */}
      {menuOpen && (
        <div className="border-t border-border bg-surface md:hidden">
          <nav className="mx-auto flex max-w-[1280px] flex-col gap-1 px-6 py-3">
            <NavLink to="/producten" onClick={sluit} className={navLinkClass}>
              {t("nav.catalogus")}
            </NavLink>
            <NavLink to="/bestellingen" onClick={sluit} className={navLinkClass}>
              {t("nav.bestellingen")}
            </NavLink>
            {isAdmin && (
              <NavLink to="/admin" onClick={sluit} className={navLinkClass}>
                {t("nav.admin")}
              </NavLink>
            )}
            {ingelogd ? (
              <button
                type="button"
                onClick={handleUitloggen}
                className="rounded-md px-3 py-2 text-left text-[15px] font-medium tracking-tight text-ink transition hover:text-primary-600"
              >
                {t("nav.uitloggen")}
              </button>
            ) : (
              <NavLink
                to="/inloggen"
                onClick={sluit}
                className={navLinkClass}
              >
                {t("nav.inloggen")}
              </NavLink>
            )}
            <div className="pt-2">
              <LanguageSwitcher />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

export default Navigatiebalk;
