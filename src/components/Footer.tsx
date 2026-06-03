import React from "react";
import { Link } from "react-router-dom";
import { useTaal } from "../i18n/LanguageContext";

function Footer() {
  const { t } = useTaal();
  const jaar = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-border bg-surface">
      <div className="mx-auto grid max-w-[1280px] gap-8 px-6 py-12 sm:grid-cols-2 lg:grid-cols-3">
        {/* Merk + tagline */}
        <div>
          <div className="flex items-center gap-2 font-display text-lg font-bold tracking-tight text-ink">
            <span aria-hidden="true">⛑️</span> BouwPortal
          </div>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink-muted">
            {t("footer.tagline")}
          </p>
        </div>

        {/* Navigatie */}
        <div>
          <h3 className="mb-3 text-sm font-semibold text-ink">
            {t("footer.navigatie")}
          </h3>
          <ul className="flex flex-col gap-2 text-sm text-ink-muted">
            <li>
              <Link to="/producten" className="transition hover:text-primary-600">
                {t("nav.catalogus")}
              </Link>
            </li>
            <li>
              <Link
                to="/bestellingen"
                className="transition hover:text-primary-600"
              >
                {t("nav.bestellingen")}
              </Link>
            </li>
            <li>
              <Link
                to="/winkelwagen"
                className="transition hover:text-primary-600"
              >
                {t("wagen.titel")}
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="mb-3 text-sm font-semibold text-ink">
            {t("footer.contact")}
          </h3>
          <ul className="flex flex-col gap-2 text-sm text-ink-muted">
            <li>BouwPortal B.V.</li>
            <li>
              Industrieweg 12
              <br />
              1234 AB Amsterdam
            </li>
            <li>
              <a
                href="tel:+31201234567"
                className="transition hover:text-primary-600"
              >
                020 123 4567
              </a>
            </li>
            <li>
              <a
                href="mailto:verkoop@bouwportal.nl"
                className="transition hover:text-primary-600"
              >
                verkoop@bouwportal.nl
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto max-w-[1280px] px-6 py-5 text-xs text-ink-subtle">
          © {jaar} BouwPortal B.V. — {t("footer.rechten")}
        </div>
      </div>
    </footer>
  );
}

export default Footer;
