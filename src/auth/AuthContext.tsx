import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import { Session, User } from "@supabase/supabase-js";
import { supabase } from "../supabaseClient";

interface AuthWaarde {
  gebruiker: User | null;
  ingelogd: boolean;
  laden: boolean;
  inloggen: (email: string, wachtwoord: string) => Promise<void>;
  registreren: (
    email: string,
    wachtwoord: string
  ) => Promise<{ bevestigingNodig: boolean }>;
  uitloggen: () => Promise<void>;
}

const AuthContext = createContext<AuthWaarde | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [sessie, setSessie] = useState<Session | null>(null);
  const [laden, setLaden] = useState(true);

  useEffect(() => {
    if (!supabase) {
      setLaden(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSessie(data.session);
      setLaden(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, sessie) => {
      setSessie(sessie);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  const inloggen = async (email: string, wachtwoord: string) => {
    if (!supabase) throw new Error("Authenticatie is niet beschikbaar.");
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: wachtwoord,
    });
    if (error) throw new Error(error.message);
  };

  const registreren = async (email: string, wachtwoord: string) => {
    if (!supabase) throw new Error("Authenticatie is niet beschikbaar.");
    const { data, error } = await supabase.auth.signUp({
      email,
      password: wachtwoord,
    });
    if (error) throw new Error(error.message);
    // Geen sessie terug = e-mailbevestiging staat aan in Supabase.
    return { bevestigingNodig: !data.session };
  };

  const uitloggen = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider
      value={{
        gebruiker: sessie?.user ?? null,
        ingelogd: Boolean(sessie?.user),
        laden,
        inloggen,
        registreren,
        uitloggen,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth moet binnen een AuthProvider gebruikt worden.");
  }
  return ctx;
}
