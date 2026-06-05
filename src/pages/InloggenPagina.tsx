import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTaal } from "../i18n/LanguageContext";
import { useAuth } from "../auth/AuthContext";

const veld =
  "rounded-xl border border-border bg-white px-4 py-3.5 text-[17px] tracking-tight text-ink outline-none transition placeholder:text-ink-subtle focus:border-primary-600 focus:ring-4 focus:ring-primary-600/25";

function InloggenPagina() {
  const { t } = useTaal();
  const { inloggen, registreren, ingelogd } = useAuth();
  const navigate = useNavigate();

  const [modus, setModus] = useState<"inloggen" | "registreren">("inloggen");
  const [email, setEmail] = useState("");
  const [wachtwoord, setWachtwoord] = useState("");
  const [bezig, setBezig] = useState(false);
  const [foutTekst, setFoutTekst] = useState<string | null>(null);
  const [melding, setMelding] = useState<string | null>(null);

  // Al ingelogd? Dan door naar de bestellingen.
  useEffect(() => {
    if (ingelogd) navigate("/bestellingen", { replace: true });
  }, [ingelogd, navigate]);

  const verstuur = async (e: React.FormEvent) => {
    e.preventDefault();
    setBezig(true);
    setFoutTekst(null);
    setMelding(null);
    try {
      if (modus === "inloggen") {
        await inloggen(email.trim(), wachtwoord);
        navigate("/bestellingen", { replace: true });
      } else {
        const { bevestigingNodig } = await registreren(email.trim(), wachtwoord);
        if (bevestigingNodig) {
          setMelding(t("auth.bevestig_email"));
          setModus("inloggen");
        } else {
          navigate("/bestellingen", { replace: true });
        }
      }
    } catch (e) {
      setFoutTekst(e instanceof Error ? e.message : t("auth.fout"));
    } finally {
      setBezig(false);
    }
  };

  const isInloggen = modus === "inloggen";

  return (
    <section className="mx-auto max-w-[440px] px-6 pt-16 pb-16">
      <div className="rounded-[18px] bg-surface p-8 shadow-[0_4px_16px_rgba(0,0,0,0.06)]">
        <h1 className="mb-6 font-display text-[28px] font-semibold tracking-tight text-ink">
          {isInloggen ? t("auth.inloggen") : t("auth.registreren")}
        </h1>

        {melding && (
          <p className="mb-4 rounded-lg bg-success-soft px-4 py-3 text-sm text-success-text">
            {melding}
          </p>
        )}
        {foutTekst && (
          <p className="mb-4 rounded-lg bg-error-soft px-4 py-3 text-sm text-error-text">
            {foutTekst}
          </p>
        )}

        <form className="flex flex-col gap-4" onSubmit={verstuur} noValidate>
          <label className="flex flex-col gap-2 text-xs tracking-tight text-ink-muted">
            {t("auth.email")}
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={veld}
            />
          </label>
          <label className="flex flex-col gap-2 text-xs tracking-tight text-ink-muted">
            {t("auth.wachtwoord")}
            <input
              type="password"
              autoComplete={isInloggen ? "current-password" : "new-password"}
              required
              minLength={6}
              value={wachtwoord}
              onChange={(e) => setWachtwoord(e.target.value)}
              className={veld}
            />
          </label>

          <button
            type="submit"
            disabled={bezig}
            className="mt-2 min-h-[44px] rounded-full bg-primary-600 px-6 text-[17px] font-semibold text-white transition hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {bezig
              ? t("auth.bezig")
              : isInloggen
              ? t("auth.inloggen")
              : t("auth.registreren")}
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            setModus(isInloggen ? "registreren" : "inloggen");
            setFoutTekst(null);
            setMelding(null);
          }}
          className="mt-5 text-sm text-primary-600 hover:underline"
        >
          {isInloggen ? t("auth.naar_registreren") : t("auth.naar_inloggen")}
        </button>
      </div>
    </section>
  );
}

export default InloggenPagina;
