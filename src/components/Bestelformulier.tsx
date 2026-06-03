import React, { useEffect, useMemo, useState } from "react";
import { WinkelwagenItem } from "../types";
import { useTaal } from "../i18n/LanguageContext";
import "./Bestelformulier.css";

const BTW_TARIEF = 0.21;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Nederlandse postcode: 4 cijfers (niet met 0 beginnend), optionele spatie, 2 letters.
const POSTCODE_REGEX = /^[1-9][0-9]{3}\s?[a-zA-Z]{2}$/;

type AdresStatus = "leeg" | "laden" | "gevonden" | "niet-gevonden" | "fout";

interface BestelformulierProps {
  winkelwagen: WinkelwagenItem[];
  onTerug: () => void;
  onBestellingGeplaatst: () => void;
  toonOverzicht?: boolean;
  toonTerug?: boolean;
}

interface Velden {
  bedrijfsnaam: string;
  contactpersoon: string;
  email: string;
  telefoon: string;
  postcode: string;
  huisnummer: string;
  toevoeging: string;
  straat: string;
  plaats: string;
  leverdatum: string;
  opmerkingen: string;
}

const legeVelden: Velden = {
  bedrijfsnaam: "",
  contactpersoon: "",
  email: "",
  telefoon: "",
  postcode: "",
  huisnummer: "",
  toevoeging: "",
  straat: "",
  plaats: "",
  leverdatum: "",
  opmerkingen: "",
};

// Geeft een datum die N werkdagen (ma–vr) na de startdatum ligt.
function voegWerkdagenToe(start: Date, werkdagen: number): Date {
  const datum = new Date(start);
  let toegevoegd = 0;
  while (toegevoegd < werkdagen) {
    datum.setDate(datum.getDate() + 1);
    const dag = datum.getDay();
    if (dag !== 0 && dag !== 6) {
      toegevoegd += 1;
    }
  }
  return datum;
}

function naarISODatum(datum: Date): string {
  const jaar = datum.getFullYear();
  const maand = String(datum.getMonth() + 1).padStart(2, "0");
  const dag = String(datum.getDate()).padStart(2, "0");
  return `${jaar}-${maand}-${dag}`;
}

function Bestelformulier({
  winkelwagen,
  onTerug,
  onBestellingGeplaatst,
  toonOverzicht = true,
  toonTerug = true,
}: BestelformulierProps) {
  const { t, tekst, formatEuro } = useTaal();

  const [velden, setVelden] = useState<Velden>(legeVelden);
  const [fouten, setFouten] = useState<Partial<Record<keyof Velden, string>>>(
    {}
  );
  const [adresStatus, setAdresStatus] = useState<AdresStatus>("leeg");
  const [ordernummer, setOrdernummer] = useState<string | null>(null);

  // Vroegste leverdatum = 2 werkdagen vanaf vandaag (berekend bij het mounten).
  const minLeverdatum = useMemo(
    () => naarISODatum(voegWerkdagenToe(new Date(), 2)),
    []
  );

  const { postcode, huisnummer } = velden;
  const postcodeGeldig = POSTCODE_REGEX.test(postcode.trim());

  // Zoekt straat + plaats op via de PDOK Locatieserver zodra postcode (geldig)
  // én huisnummer ingevuld zijn. Met debounce en netjes afbreken bij wijziging.
  useEffect(() => {
    if (!postcodeGeldig || !huisnummer.trim()) {
      setAdresStatus("leeg");
      return;
    }

    const schonePostcode = postcode.replace(/\s/g, "").toUpperCase();
    const controller = new AbortController();

    const timer = setTimeout(() => {
      setAdresStatus("laden");
      // Alleen postcode + huisnummer bepalen straat en plaats; de toevoeging
      // (huisletter/bis) verandert die niet en zou alleen valse misses geven.
      const query = `postcode:${schonePostcode} and huisnummer:${huisnummer.trim()}`;
      const url = `https://api.pdok.nl/bzk/locatieserver/search/v3_1/free?fq=type:adres&rows=1&q=${encodeURIComponent(
        query
      )}`;

      fetch(url, { signal: controller.signal })
        .then((res) => {
          if (!res.ok) throw new Error("netwerkfout");
          return res.json();
        })
        .then((data) => {
          const doc = data?.response?.docs?.[0];
          if (doc?.straatnaam) {
            setVelden((huidig) => ({
              ...huidig,
              straat: doc.straatnaam,
              plaats: doc.woonplaatsnaam ?? huidig.plaats,
            }));
            setAdresStatus("gevonden");
          } else {
            setAdresStatus("niet-gevonden");
          }
        })
        .catch((err) => {
          if (err.name !== "AbortError") {
            setAdresStatus("fout");
          }
        });
    }, 500);

    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [postcode, huisnummer, postcodeGeldig]);

  const totaalExclBtw = winkelwagen.reduce(
    (som, item) => som + item.product.prijs * item.aantal,
    0
  );
  const btwBedrag = totaalExclBtw * BTW_TARIEF;
  const totaalInclBtw = totaalExclBtw + btwBedrag;

  const wijzig = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setVelden((huidig) => ({ ...huidig, [name]: value }));
  };

  // Formatteert de postcode bij verlaten van het veld naar "1234 AB".
  const formatteerPostcode = () => {
    const schoon = velden.postcode.replace(/\s/g, "").toUpperCase();
    if (POSTCODE_REGEX.test(schoon)) {
      setVelden((huidig) => ({
        ...huidig,
        postcode: `${schoon.slice(0, 4)} ${schoon.slice(4)}`,
      }));
    }
  };

  const valideer = (): Partial<Record<keyof Velden, string>> => {
    const nieuweFouten: Partial<Record<keyof Velden, string>> = {};

    if (!velden.bedrijfsnaam.trim()) {
      nieuweFouten.bedrijfsnaam = t("val.bedrijfsnaam");
    }
    if (!velden.contactpersoon.trim()) {
      nieuweFouten.contactpersoon = t("val.contactpersoon");
    }
    if (!velden.email.trim()) {
      nieuweFouten.email = t("val.email_verplicht");
    } else if (!EMAIL_REGEX.test(velden.email.trim())) {
      nieuweFouten.email = t("val.email_ongeldig");
    }
    if (!velden.postcode.trim()) {
      nieuweFouten.postcode = t("val.postcode_verplicht");
    } else if (!postcodeGeldig) {
      nieuweFouten.postcode = t("val.postcode_ongeldig");
    }
    if (!velden.huisnummer.trim()) {
      nieuweFouten.huisnummer = t("val.huisnummer");
    }
    if (!velden.straat.trim()) {
      nieuweFouten.straat = t("val.straat");
    }
    if (!velden.plaats.trim()) {
      nieuweFouten.plaats = t("val.plaats");
    }
    if (!velden.leverdatum) {
      nieuweFouten.leverdatum = t("val.leverdatum_verplicht");
    } else if (velden.leverdatum < minLeverdatum) {
      nieuweFouten.leverdatum = t("val.leverdatum_tevroeg");
    }

    return nieuweFouten;
  };

  const verstuur = (e: React.FormEvent) => {
    e.preventDefault();
    const resultaat = valideer();
    setFouten(resultaat);
    if (Object.keys(resultaat).length > 0) {
      return;
    }

    setOrdernummer(crypto.randomUUID());
    onBestellingGeplaatst(); // maakt de winkelwagen leeg in App
  };

  // Bevestigingsscherm na het plaatsen van de bestelling.
  if (ordernummer) {
    return (
      <div className="bestelling">
        <div className="bestelling__bevestiging">
          <span className="bestelling__vinkje">✓</span>
          <h2>{t("bevest.titel")}</h2>
          <p
            dangerouslySetInnerHTML={{
              __html: t("bevest.tekst", {
                email: `<strong>${velden.email}</strong>`,
              }),
            }}
          />
          <div className="bestelling__ordernummer">
            <span>{t("bevest.ordernummer")}</span>
            <code>{ordernummer}</code>
          </div>
          <button
            type="button"
            className="bestelling__knop-primair"
            onClick={onTerug}
          >
            {t("bevest.verder")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bestelling">
      {toonTerug && (
        <button type="button" className="bestelling__terug" onClick={onTerug}>
          {t("best.terug")}
        </button>
      )}

      <h1 className="bestelling__titel">{t("best.titel")}</h1>

      <div
        className={
          "bestelling__layout" +
          (toonOverzicht ? "" : " bestelling__layout--smal")
        }
      >
        <form className="bestelling__formulier" onSubmit={verstuur} noValidate>
          <fieldset className="bestelling__groep">
            <legend>{t("best.bedrijfsgegevens")}</legend>

            <label className="veld">
              {t("veld.bedrijfsnaam")}
              <input
                name="bedrijfsnaam"
                value={velden.bedrijfsnaam}
                onChange={wijzig}
                className={fouten.bedrijfsnaam ? "veld--fout" : ""}
              />
              {fouten.bedrijfsnaam && (
                <span className="veld__fout">{fouten.bedrijfsnaam}</span>
              )}
            </label>

            <label className="veld">
              {t("veld.contactpersoon")}
              <input
                name="contactpersoon"
                value={velden.contactpersoon}
                onChange={wijzig}
                className={fouten.contactpersoon ? "veld--fout" : ""}
              />
              {fouten.contactpersoon && (
                <span className="veld__fout">{fouten.contactpersoon}</span>
              )}
            </label>

            <div className="veld-rij">
              <label className="veld">
                {t("veld.email")}
                <input
                  type="email"
                  name="email"
                  value={velden.email}
                  onChange={wijzig}
                  className={fouten.email ? "veld--fout" : ""}
                />
                {fouten.email && (
                  <span className="veld__fout">{fouten.email}</span>
                )}
              </label>

              <label className="veld">
                {t("veld.telefoon")}
                <input
                  type="tel"
                  name="telefoon"
                  value={velden.telefoon}
                  onChange={wijzig}
                />
              </label>
            </div>
          </fieldset>

          <fieldset className="bestelling__groep">
            <legend>{t("best.leveradres")}</legend>

            <div className="veld-rij">
              <label className="veld veld--smal">
                {t("veld.postcode")}
                <input
                  name="postcode"
                  placeholder="1234 AB"
                  value={velden.postcode}
                  onChange={wijzig}
                  onBlur={formatteerPostcode}
                  className={fouten.postcode ? "veld--fout" : ""}
                />
                {fouten.postcode && (
                  <span className="veld__fout">{fouten.postcode}</span>
                )}
              </label>

              <label className="veld veld--smal">
                {t("veld.huisnummer")}
                <input
                  name="huisnummer"
                  value={velden.huisnummer}
                  onChange={wijzig}
                  className={fouten.huisnummer ? "veld--fout" : ""}
                />
                {fouten.huisnummer && (
                  <span className="veld__fout">{fouten.huisnummer}</span>
                )}
              </label>

              <label className="veld veld--smal">
                {t("veld.toevoeging")}
                <input
                  name="toevoeging"
                  placeholder={t("ph.toevoeging")}
                  value={velden.toevoeging}
                  onChange={wijzig}
                />
              </label>
            </div>

            {adresStatus === "laden" && (
              <span className="adres-status">{t("adres.laden")}</span>
            )}
            {adresStatus === "gevonden" && (
              <span className="adres-status adres-status--ok">
                {t("adres.gevonden")}
              </span>
            )}
            {adresStatus === "niet-gevonden" && (
              <span className="adres-status adres-status--waarschuwing">
                {t("adres.nietgevonden")}
              </span>
            )}
            {adresStatus === "fout" && (
              <span className="adres-status adres-status--waarschuwing">
                {t("adres.fout")}
              </span>
            )}

            <label className="veld">
              {t("veld.straat")}
              <input
                name="straat"
                value={velden.straat}
                onChange={wijzig}
                className={fouten.straat ? "veld--fout" : ""}
              />
              {fouten.straat && (
                <span className="veld__fout">{fouten.straat}</span>
              )}
            </label>

            <label className="veld">
              {t("veld.plaats")}
              <input
                name="plaats"
                value={velden.plaats}
                onChange={wijzig}
                className={fouten.plaats ? "veld--fout" : ""}
              />
              {fouten.plaats && (
                <span className="veld__fout">{fouten.plaats}</span>
              )}
            </label>

            <label className="veld">
              {t("veld.leverdatum")}
              <input
                type="date"
                name="leverdatum"
                min={minLeverdatum}
                value={velden.leverdatum}
                onChange={wijzig}
                className={fouten.leverdatum ? "veld--fout" : ""}
              />
              {fouten.leverdatum && (
                <span className="veld__fout">{fouten.leverdatum}</span>
              )}
            </label>
          </fieldset>

          <fieldset className="bestelling__groep">
            <legend>{t("best.opmerkingen")}</legend>
            <label className="veld">
              <textarea
                name="opmerkingen"
                rows={4}
                value={velden.opmerkingen}
                onChange={wijzig}
                placeholder={t("ph.opmerkingen")}
              />
            </label>
          </fieldset>

          <button type="submit" className="bestelling__knop-primair">
            {t("best.plaatsen")}
          </button>
        </form>

        {toonOverzicht && (
        <aside className="bestelling__overzicht">
          <h2>{t("best.overzicht")}</h2>
          {winkelwagen.length === 0 ? (
            <p className="bestelling__leeg">{t("wagen.leeg")}</p>
          ) : (
            <>
              <ul className="overzicht__lijst">
                {winkelwagen.map(({ product, aantal }) => (
                  <li key={product.id} className="overzicht__regel">
                    <span className="overzicht__naam">
                      {tekst(product.naam)}
                      <span className="overzicht__aantal">
                        {aantal} × {formatEuro(product.prijs)}
                      </span>
                    </span>
                    <span className="overzicht__bedrag">
                      {formatEuro(product.prijs * aantal)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="overzicht__totalen">
                <div className="totaal-regel">
                  <span>{t("totaal.subtotaal")}</span>
                  <span>{formatEuro(totaalExclBtw)}</span>
                </div>
                <div className="totaal-regel">
                  <span>{t("totaal.btw")}</span>
                  <span>{formatEuro(btwBedrag)}</span>
                </div>
                <div className="totaal-regel totaal-regel--eind">
                  <span>{t("totaal.totaal")}</span>
                  <span>{formatEuro(totaalInclBtw)}</span>
                </div>
              </div>
            </>
          )}
        </aside>
        )}
      </div>
    </div>
  );
}

export default Bestelformulier;
