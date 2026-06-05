import { WinkelwagenItem } from "../types";
import { Vertaald } from "./producten";
import { supabase } from "../supabaseClient";

export interface BestelInvoer {
  bedrijfsnaam: string;
  contactpersoon: string;
  email: string;
  telefoon: string;
  straat: string;
  huisnummer: string;
  toevoeging: string;
  postcode: string;
  plaats: string;
  leverdatum: string;
  opmerkingen: string;
  subtotaal: number;
  btwBedrag: number;
  totaal: number;
  items: WinkelwagenItem[];
}

const tweeDecimalen = (n: number) => Number(n.toFixed(2));
const ofNull = (s: string) => (s.trim() === "" ? null : s.trim());

/**
 * Plaatst een bestelling. Schrijft naar Supabase (bestellingen + bestelregels)
 * wanneer geconfigureerd; anders genereert het alleen lokaal een ordernummer.
 * Geeft het ordernummer terug.
 */
export async function plaatsBestelling(invoer: BestelInvoer): Promise<string> {
  // Eigen id genereren, zodat we de regels kunnen koppelen zonder de rij terug
  // te hoeven lezen (de tabellen hebben bewust geen publieke SELECT-policy).
  const bestellingId = crypto.randomUUID();
  const ordernummer = `BP-${bestellingId.split("-")[0].toUpperCase()}`;

  if (!supabase) {
    return ordernummer; // fallback zonder database
  }

  // Koppel de bestelling aan de ingelogde gebruiker (vereist door RLS).
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    throw new Error("Niet ingelogd");
  }

  const { error: bestellingFout } = await supabase.from("bestellingen").insert({
    id: bestellingId,
    ordernummer,
    user_id: user.id,
    bedrijfsnaam: invoer.bedrijfsnaam.trim(),
    contactpersoon: invoer.contactpersoon.trim(),
    email: invoer.email.trim(),
    telefoon: ofNull(invoer.telefoon),
    straat: invoer.straat.trim(),
    huisnummer: invoer.huisnummer.trim(),
    toevoeging: ofNull(invoer.toevoeging),
    postcode: invoer.postcode.trim(),
    plaats: invoer.plaats.trim(),
    leverdatum: invoer.leverdatum,
    opmerkingen: ofNull(invoer.opmerkingen),
    subtotaal: tweeDecimalen(invoer.subtotaal),
    btw_bedrag: tweeDecimalen(invoer.btwBedrag),
    totaal: tweeDecimalen(invoer.totaal),
  });

  if (bestellingFout) {
    throw new Error(bestellingFout.message);
  }

  const regels = invoer.items.map(({ product, aantal }) => ({
    bestelling_id: bestellingId,
    product_id: product.id,
    naam: product.naam,
    aantal,
    stuksprijs: tweeDecimalen(product.prijs),
    regeltotaal: tweeDecimalen(product.prijs * aantal),
  }));

  const { error: regelFout } = await supabase
    .from("bestelregels")
    .insert(regels);

  if (regelFout) {
    throw new Error(regelFout.message);
  }

  return ordernummer;
}

export interface Bestelregel {
  id: string;
  product_id: number;
  naam: Vertaald;
  aantal: number;
  stuksprijs: number;
  regeltotaal: number;
}

export interface Bestelling {
  id: string;
  ordernummer: string;
  besteldatum: string;
  bedrijfsnaam: string;
  contactpersoon: string;
  email: string;
  plaats: string;
  subtotaal: number;
  btwBedrag: number;
  totaal: number;
  status: string;
  regels: Bestelregel[];
}

function mapBestelling(rij: any): Bestelling {
  return {
    id: rij.id,
    ordernummer: rij.ordernummer,
    besteldatum: rij.besteldatum,
    bedrijfsnaam: rij.bedrijfsnaam,
    contactpersoon: rij.contactpersoon,
    email: rij.email,
    plaats: rij.plaats,
    subtotaal: Number(rij.subtotaal),
    btwBedrag: Number(rij.btw_bedrag),
    totaal: Number(rij.totaal),
    status: rij.status,
    regels: (rij.bestelregels ?? []).map((r: any) => ({
      id: r.id,
      product_id: r.product_id,
      naam: r.naam,
      aantal: r.aantal,
      stuksprijs: Number(r.stuksprijs),
      regeltotaal: Number(r.regeltotaal),
    })),
  };
}

/** Haalt alle bestellingen op (met regels), nieuwste eerst. */
export async function haalBestellingen(): Promise<Bestelling[]> {
  if (!supabase) {
    return [];
  }

  const { data, error } = await supabase
    .from("bestellingen")
    .select("*, bestelregels(*)")
    .order("besteldatum", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data as any[]).map(mapBestelling);
}

/** Werkt de status van een bestelling bij (alleen toegestaan voor admins via RLS). */
export async function updateBestellingStatus(
  id: string,
  status: string
): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from("bestellingen")
    .update({ status })
    .eq("id", id);
  if (error) {
    throw new Error(error.message);
  }
}
