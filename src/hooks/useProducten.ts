import { useEffect, useState } from "react";
import { Product } from "../data/producten";
import { haalProducten } from "../data/productenApi";

interface ProductenResultaat {
  producten: Product[];
  laden: boolean;
  fout: string | null;
}

/** Laadt alle producten (uit Postgres of de fallback) bij het mounten. */
export function useProducten(): ProductenResultaat {
  const [producten, setProducten] = useState<Product[]>([]);
  const [laden, setLaden] = useState(true);
  const [fout, setFout] = useState<string | null>(null);

  useEffect(() => {
    let actief = true;

    haalProducten()
      .then((data) => {
        if (actief) {
          setProducten(data);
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

  return { producten, laden, fout };
}
