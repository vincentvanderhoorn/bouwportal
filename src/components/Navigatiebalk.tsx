import React from "react";
import { Link, NavLink } from "react-router-dom";
import { useTaal } from "../i18n/LanguageContext";
import LanguageSwitcher from "./LanguageSwitcher";

interface NavigatiebalkProps {
  aantalArtikelen: number;
}

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  [
    "rounded-full px-3 py-1.5 text-[15px] tracking-tight transition",
    isActive
      ? "bg-ink text-white"
      : "text-ink hover:bg-black/[0.06]",
  ].join(" ");

function Navigatiebalk({ aantalArtikelen }: NavigatiebalkProps) {
  const { t } = useTaal();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-7 border-b border-black/[0.08] bg-white px-10 max-[640px]:gap-3 max-[640px]:px-4">
      <Link
        to="/"
        className="font-display text-xl font-bold tracking-tight text-ink no-underline"
      >
        Bouwportal
      </Link>

      <nav className="flex items-center gap-2 max-[640px]:gap-0.5">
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

      <div className="ml-auto flex items-center gap-4">
        <LanguageSwitcher />
        <NavLink
          to="/winkelwagen"
          className="relative inline-flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-black/[0.06]"
          aria-label={t("wagen.titel")}
        >
          <span className="text-xl leading-none">🛒</span>
          {aantalArtikelen > 0 && (
            <span className="absolute -right-1 -top-0.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary-600 px-1.5 text-xs font-semibold text-white">
              {aantalArtikelen}
            </span>
          )}
        </NavLink>
      </div>
    </header>
  );
}

export default Navigatiebalk;
