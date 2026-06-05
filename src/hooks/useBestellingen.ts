import { useEffect, useState } from "react";
import { Bestelling, haalBestellingen } from "../data/bestellingenApi";

interface BestellingenResultaat {
  bestellingen: Bestelling[];
  laden: boolean;
  fout: string | null;
}

/** Laadt alle bestellingen (met regels) bij het mounten. */
export function useBestellingen(): BestellingenResultaat {
  const [bestellingen, setBestellingen] = useState<Bestelling[]>([]);
  const [laden, setLaden] = useState(true);
  const [fout, setFout] = useState<string | null>(null);

  useEffect(() => {
    let actief = true;

    haalBestellingen()
      .then((data) => {
        if (actief) {
          setBestellingen(data);
          setLaden(false);
        }
      })
      .catch((e) => {
        if (actief) {
          setFout(e?.message ?? "Onbekende fout");
          setLaden(false);
        }
      });

    return () => {
      actief = false;
    };
  }, []);

  return { bestellingen, laden, fout };
}
