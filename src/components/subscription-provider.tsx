import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { useLocation } from "@tanstack/react-router";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { fromRow, toRow, type Subscription } from "@/lib/subscriptions";
import { AuthScreen } from "@/components/auth-screen";

type Store = {
  user: User;
  subscriptions: Subscription[];
  loading: boolean;
  save: (subscription: Subscription, isNew: boolean) => Promise<string | null>;
  remove: (id: string) => Promise<string | null>;
  signOut: () => Promise<void>;
  displayName: string;
  currency: string;
  setPreferences: (name: string, currency: string) => void;
};
const Context = createContext<Store | null>(null);

export function SubscriptionProvider({ children }: { children: ReactNode }) {
  const pathname = useLocation({ select: (location) => location.pathname });
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [currency, setCurrency] = useState("EUR");

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      setReady(true);
    });
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      setUser(session?.user ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from("subscriptions")
      .select("*")
      .order("renewal_date", { ascending: true });
    setSubscriptions((data ?? []).map(fromRow));
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!user) {
      setSubscriptions([]);
      return;
    }
    setDisplayName(user.email?.split("@")[0] ?? "Utilisateur");
    void load();
  }, [user, load]);

  // The password reset page is opened from an e-mail link, with or without a session.
  if (pathname === "/reset-password") return <>{children}</>;
  if (!ready) return null;
  if (!user) return <AuthScreen />;

  return (
    <Context.Provider
      value={{
        user,
        subscriptions,
        loading,
        displayName,
        currency,
        save: async (s, isNew) => {
          const row = toRow(s, user.id);
          const { error } = isNew
            ? await supabase.from("subscriptions").insert(row)
            : await supabase.from("subscriptions").update(row).eq("id", s.id).eq("user_id", user.id);
          if (error) return "L’enregistrement a échoué. Réessayez.";
          await load();
          return null;
        },
        remove: async (id) => {
          const { error } = await supabase
            .from("subscriptions")
            .delete()
            .eq("id", id)
            .eq("user_id", user.id);
          if (error) return "La suppression a échoué. Réessayez.";
          await load();
          return null;
        },
        signOut: async () => {
          await supabase.auth.signOut();
        },
        setPreferences: (name, code) => {
          setDisplayName(name);
          setCurrency(code);
        },
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useSubscriptions() {
  const context = useContext(Context);
  if (!context) throw new Error("SubscriptionProvider is required");
  return context;
}
