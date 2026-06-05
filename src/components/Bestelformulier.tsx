import React, { useEffect, useMemo, useState } from "react";
import { WinkelwagenItem } from "../types";
import { useTaal } from "../i18n/LanguageContext";
import { plaatsBestelling } from "../data/bestellingenApi";
import DateField from "./DateField";

const BTW_TARIEF = 0.21;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Nederlandse postcode: 4 cijfers (niet met 0 beginnend), optionele spatie, 2 letters.
const POSTCODE_REGEX = /^[1-9][0-9]{3}\s?[a-zA-Z]{2}$/;

type AdresStatus = "leeg" | "laden" | "gevonden" | "niet-gevonden" | "fout";

interface BestelformulierProps {
  winkelwagen: WinkelwagenItem[];
  onTerug: () => void;
  onGeplaatst: (ordernummer: string, email: string) => void;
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

const labelCls = "flex flex-col gap-2 text-xs tracking-tight text-ink-muted";
const veldBasis =
  "rounded-xl border bg-white px-4 py-3.5 text-[17px] font-normal tracking-tight text-ink outline-none transition placeholder:text-ink-subtle focus:border-primary-600 focus:ring-4 focus:ring-primary-600/25";
const foutCls = "text-sm text-error-text";
const groepCls = "rounded-[18px] bg-white p-7 pb-8 shadow-[0_4px_16px_rgba(0,0,0,0.06)]";
const legendCls = "mb-1 text-2xl font-semibold tracking-tight text-ink";
const primaireKnop =
  "self-start min-h-[44px] rounded-full bg-primary-600 px-[26px] py-3 text-[17px] text-white transition hover:bg-primary-700";

const veldRand = (fout?: string) =>
  `${veldBasis} ${fout ? "border-error" : "border-border"}`;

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

// Parseert "YYYY-MM-DD" als lokale datum (voorkomt tijdzone-verschuiving).
function isoNaarDatum(iso: string): Date | undefined {
  if (!iso) return undefined;
  const [jaar, maand, dag] = iso.split("-").map(Number);
  return new Date(jaar, maand - 1, dag);
}

function Bestelformulier({
  winkelwagen,
  onTerug,
  onGeplaatst,
  toonOverzicht = true,
  toonTerug = true,
}: BestelformulierProps) {
  const { t, tekst, formatEuro } = useTaal();

  const [velden, setVelden] = useState<Velden>(legeVelden);
  const [fouten, setFouten] = useState<Partial<Record<keyof Velden, string>>>(
    {}
  );
  const [adresStatus, setAdresStatus] = useState<AdresStatus>("leeg");
  const [bezig, setBezig] = useState(false);
  const [verzendFout, setVerzendFout] = useState(false);

  const minLeverdatumDatum = useMemo(() => voegWerkdagenToe(new Date(), 2), []);
  const minLeverdatum = useMemo(
    () => naarISODatum(minLeverdatumDatum),
    [minLeverdatumDatum]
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

    if (!velden.bedrijfsnaam.trim())
      nieuweFouten.bedrijfsnaam = t("val.bedrijfsnaam");
    if (!velden.contactpersoon.trim())
      nieuweFouten.contactpersoon = t("val.contactpersoon");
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
    if (!velden.huisnummer.trim()) nieuweFouten.huisnummer = t("val.huisnummer");
    if (!velden.straat.trim()) nieuweFouten.straat = t("val.straat");
    if (!velden.plaats.trim()) nieuweFouten.plaats = t("val.plaats");
    if (!velden.leverdatum) {
      nieuweFouten.leverdatum = t("val.leverdatum_verplicht");
    } else if (velden.leverdatum < minLeverdatum) {
      nieuweFouten.leverdatum = t("val.leverdatum_tevroeg");
    }

    return nieuweFouten;
  };

  const verstuur = async (e: React.FormEvent) => {
    e.preventDefault();
    const resultaat = valideer();
    setFouten(resultaat);
    if (Object.keys(resultaat).length > 0) return;

    setBezig(true);
    setVerzendFout(false);
    try {
      const nummer = await plaatsBestelling({
        bedrijfsnaam: velden.bedrijfsnaam,
        contactpersoon: velden.contactpersoon,
        email: velden.email,
        telefoon: velden.telefoon,
        straat: velden.straat,
        huisnummer: velden.huisnummer,
        toevoeging: velden.toevoeging,
        postcode: velden.postcode,
        plaats: velden.plaats,
        leverdatum: velden.leverdatum,
        opmerkingen: velden.opmerkingen,
        subtotaal: totaalExclBtw,
        btwBedrag,
        totaal: totaalInclBtw,
        items: winkelwagen,
      });
      onGeplaatst(nummer, velden.email.trim());
    } catch {
      setVerzendFout(true);
    } finally {
      setBezig(false);
    }
  };

  return (
    <div className="w-full">
      {toonTerug && (
        <button
          type="button"
          onClick={onTerug}
          className="mb-6 text-[17px] tracking-tight text-[#0066cc] hover:underline"
        >
          {t("best.terug")}
        </button>
      )}

      <h1 className="mb-10 font-display text-[40px] font-semibold leading-[1.05] tracking-tight text-ink">
        {t("best.titel")}
      </h1>

      <div
        className={`grid items-start gap-8 ${
          toonOverzicht ? "lg:grid-cols-[1fr_340px]" : "grid-cols-1"
        }`}
      >
        <form className="flex flex-col gap-5" onSubmit={verstuur} noValidate>
          <fieldset className={groepCls}>
            <legend className={legendCls}>{t("best.bedrijfsgegevens")}</legend>

            <label className={`${labelCls} mt-5`}>
              {t("veld.bedrijfsnaam")}
              <input
                name="bedrijfsnaam"
                value={velden.bedrijfsnaam}
                onChange={wijzig}
                className={veldRand(fouten.bedrijfsnaam)}
              />
              {fouten.bedrijfsnaam && (
                <span className={foutCls}>{fouten.bedrijfsnaam}</span>
              )}
            </label>

            <label className={`${labelCls} mt-5`}>
              {t("veld.contactpersoon")}
              <input
                name="contactpersoon"
                value={velden.contactpersoon}
                onChange={wijzig}
                className={veldRand(fouten.contactpersoon)}
              />
              {fouten.contactpersoon && (
                <span className={foutCls}>{fouten.contactpersoon}</span>
              )}
            </label>

            <div className="mt-5 flex gap-4 max-[560px]:flex-col">
              <label className={`${labelCls} flex-1`}>
                {t("veld.email")}
                <input
                  type="email"
                  name="email"
                  value={velden.email}
                  onChange={wijzig}
                  className={veldRand(fouten.email)}
                />
                {fouten.email && <span className={foutCls}>{fouten.email}</span>}
              </label>

              <label className={`${labelCls} flex-1`}>
                {t("veld.telefoon")}
                <input
                  type="tel"
                  name="telefoon"
                  value={velden.telefoon}
                  onChange={wijzig}
                  className={veldRand()}
                />
              </label>
            </div>
          </fieldset>

          <fieldset className={groepCls}>
            <legend className={legendCls}>{t("best.leveradres")}</legend>

            <div className="mt-5 flex gap-4 max-[560px]:flex-wrap">
              <label className={`${labelCls} w-[140px]`}>
                {t("veld.postcode")}
                <input
                  name="postcode"
                  placeholder="1234 AB"
                  value={velden.postcode}
                  onChange={wijzig}
                  onBlur={formatteerPostcode}
                  className={veldRand(fouten.postcode)}
                />
                {fouten.postcode && (
                  <span className={foutCls}>{fouten.postcode}</span>
                )}
              </label>

              <label className={`${labelCls} w-[120px]`}>
                {t("veld.huisnummer")}
                <input
                  name="huisnummer"
                  value={velden.huisnummer}
                  onChange={wijzig}
                  className={veldRand(fouten.huisnummer)}
                />
                {fouten.huisnummer && (
                  <span className={foutCls}>{fouten.huisnummer}</span>
                )}
              </label>

              <label className={`${labelCls} flex-1`}>
                {t("veld.toevoeging")}
                <input
                  name="toevoeging"
                  placeholder={t("ph.toevoeging")}
                  value={velden.toevoeging}
                  onChange={wijzig}
                  className={veldRand()}
                />
              </label>
            </div>

            {adresStatus === "laden" && (
              <span className="mt-3 block text-sm tracking-tight text-ink-muted">
                {t("adres.laden")}
              </span>
            )}
            {adresStatus === "gevonden" && (
              <span className="mt-3 block text-sm tracking-tight text-success-text">
                {t("adres.gevonden")}
              </span>
            )}
            {adresStatus === "niet-gevonden" && (
              <span className="mt-3 block text-sm tracking-tight text-warning-text">
                {t("adres.nietgevonden")}
              </span>
            )}
            {adresStatus === "fout" && (
              <span className="mt-3 block text-sm tracking-tight text-warning-text">
                {t("adres.fout")}
              </span>
            )}

            <label className={`${labelCls} mt-5`}>
              {t("veld.straat")}
              <input
                name="straat"
                value={velden.straat}
                onChange={wijzig}
                className={veldRand(fouten.straat)}
              />
              {fouten.straat && <span className={foutCls}>{fouten.straat}</span>}
            </label>

            <label className={`${labelCls} mt-5`}>
              {t("veld.plaats")}
              <input
                name="plaats"
                value={velden.plaats}
                onChange={wijzig}
                className={veldRand(fouten.plaats)}
              />
              {fouten.plaats && <span className={foutCls}>{fouten.plaats}</span>}
            </label>

            <div className="mt-5">
              <DateField
                label={t("veld.leverdatum")}
                value={isoNaarDatum(velden.leverdatum)}
                onChange={(d) =>
                  setVelden((huidig) => ({
                    ...huidig,
                    leverdatum: d ? naarISODatum(d) : "",
                  }))
                }
                disabled={{ before: minLeverdatumDatum }}
                fout={Boolean(fouten.leverdatum)}
              />
              {fouten.leverdatum && (
                <span className={`${foutCls} mt-2 block`}>
                  {fouten.leverdatum}
                </span>
              )}
            </div>
          </fieldset>

          <fieldset className={groepCls}>
            <legend className={legendCls}>{t("best.opmerkingen")}</legend>
            <label className={`${labelCls} mt-5`}>
              <textarea
                name="opmerkingen"
                rows={4}
                value={velden.opmerkingen}
                onChange={wijzig}
                placeholder={t("ph.opmerkingen")}
                className={veldRand()}
              />
            </label>
          </fieldset>

          {verzendFout && (
            <p className="text-sm text-error-text">{t("best.fout")}</p>
          )}

          <button
            type="submit"
            disabled={bezig}
            className={`${primaireKnop} disabled:cursor-not-allowed disabled:opacity-60`}
          >
            {bezig ? t("best.bezig") : t("best.plaatsen")}
          </button>
        </form>

        {toonOverzicht && (
          <aside className="sticky top-20 rounded-[18px] bg-white p-7 shadow-[0_4px_16px_rgba(0,0,0,0.06)]">
            <h2 className="mb-5 text-2xl font-semibold tracking-tight text-ink">
              {t("best.overzicht")}
            </h2>
            {winkelwagen.length === 0 ? (
              <p className="text-[15px] text-ink-muted">{t("wagen.leeg")}</p>
            ) : (
              <>
                <ul className="mb-5 list-none p-0">
                  {winkelwagen.map(({ product, aantal }) => (
                    <li
                      key={product.id}
                      className="flex justify-between gap-3 border-b border-border py-3.5"
                    >
                      <span className="flex flex-col gap-0.5 text-[15px] font-medium tracking-tight text-ink">
                        {tekst(product.naam)}
                        <span className="text-[13px] font-normal text-ink-muted">
                          {aantal} × {formatEuro(product.prijs)}
                        </span>
                      </span>
                      <span className="whitespace-nowrap text-[15px] font-medium text-ink">
                        {formatEuro(product.prijs * aantal)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="pt-4">
                  <div className="mb-2 flex justify-between text-[15px] tracking-tight text-ink-muted">
                    <span>{t("totaal.subtotaal")}</span>
                    <span>{formatEuro(totaalExclBtw)}</span>
                  </div>
                  <div className="mb-2 flex justify-between text-[15px] tracking-tight text-ink-muted">
                    <span>{t("totaal.btw")}</span>
                    <span>{formatEuro(btwBedrag)}</span>
                  </div>
                  <div className="mt-3 flex justify-between border-t border-border pt-4 text-[21px] font-semibold text-ink">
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
