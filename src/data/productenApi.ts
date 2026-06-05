import { Product, Vertaald, Categorie, producten as statischeProducten } from "./producten";
import { supabase } from "../supabaseClient";

// Vorm van een rij in de Postgres-tabel (snake_case kolommen).
interface ProductRij {
  id: number;
  naam: Vertaald;
  categorie: Categorie;
  merk: string;
  prijs: number | string;
  eenheid: string;
  minimum_afname: number;
  beschrijving: Vertaald;
  voorraad: number;
}

function mapRij(rij: ProductRij): Product {
  return {
    id: rij.id,
    naam: rij.naam,
    categorie: rij.categorie,
    merk: rij.merk,
    prijs: Number(rij.prijs),
    eenheid: rij.eenheid,
    minimumAfname: rij.minimum_afname,
    beschrijving: rij.beschrijving,
    voorraad: rij.voorraad,
  };
}

/**
 * Haalt alle producten op. Gebruikt Supabase/Postgres wanneer geconfigureerd,
 * anders de statische dataset (zodat de app altijd werkt).
 */
export async function haalProducten(): Promise<Product[]> {
  if (!supabase) {
    return statischeProducten;
  }

  const { data, error } = await supabase
    .from("producten")
    .select("*")
    .order("id", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data as ProductRij[]).map(mapRij);
}

/** Haalt één product op id op (of undefined). */
export async function haalProduct(id: number): Promise<Product | undefined> {
  if (!supabase) {
    return statischeProducten.find((p) => p.id === id);
  }

  const { data, error } = await supabase
    .from("producten")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data ? mapRij(data as ProductRij) : undefined;
}
