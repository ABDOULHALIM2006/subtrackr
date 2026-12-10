import { createContext, useContext, useState, type ReactNode } from "react";
import { sampleSubscriptions, type Subscription } from "@/lib/subscriptions";

type Store = {
  subscriptions: Subscription[];
  save: (subscription: Subscription) => void;
  remove: (id: string) => void;
  displayName: string;
  currency: string;
  setPreferences: (name: string, currency: string) => void;
};
const Context = createContext<Store | null>(null);
export function SubscriptionProvider({ children }: { children: ReactNode }) {
  const [subscriptions, setSubscriptions] = useState(sampleSubscriptions);
  const [displayName, setDisplayName] = useState("Alex Martin");
  const [currency, setCurrency] = useState("EUR");
  return (
    <Context.Provider
      value={{
        subscriptions,
        displayName,
        currency,
        save: (s) =>
          setSubscriptions((old) =>
            old.some((item) => item.id === s.id)
              ? old.map((item) => (item.id === s.id ? s : item))
              : [s, ...old],
          ),
        remove: (id) => setSubscriptions((old) => old.filter((s) => s.id !== id)),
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
