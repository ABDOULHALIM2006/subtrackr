import { useState, type FormEvent } from "react";
import { Wallet } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { authErrorMessage } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AuthScreen() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email")).trim();
    const password = String(data.get("password"));
    setBusy(true);
    setMessage(null);
    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMessage(authErrorMessage(error));
      else await navigate({ to: "/" });
    } else {
      const { data: res, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: window.location.origin },
      });
      if (error) setMessage(authErrorMessage(error));
      else if (!res.session)
        setMessage("Compte créé. Confirmez votre adresse via l’e-mail reçu, puis connectez-vous.");
    }
    setBusy(false);
  }

  return (
    <main className="grid min-h-screen place-items-center bg-background px-4">
      <div className="surface w-full max-w-sm p-7">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Wallet size={21} />
          </div>
          <span className="text-xl font-extrabold">
            SubTrackr<span className="text-brand-purple">.</span>
          </span>
        </div>
        <h1 className="text-lg font-bold">
          {mode === "signin" ? "Connexion" : "Créer un compte"}
        </h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Retrouvez vos abonnements en toute sécurité.
        </p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">E-mail</Label>
            <Input id="email" name="email" type="email" required autoComplete="email" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Mot de passe</Label>
            <Input
              id="password"
              name="password"
              type="password"
              required
              minLength={6}
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
            />
          </div>
          {message && (
            <p role="alert" aria-live="polite" className="text-xs text-muted-foreground">
              {message}
            </p>
          )}
          <Button type="submit" className="w-full" disabled={busy}>
            {mode === "signin" ? "Se connecter" : "S’inscrire"}
          </Button>
        </form>
        <button
          type="button"
          className="mt-4 w-full text-center text-xs font-semibold text-primary"
          onClick={() => {
            setMode(mode === "signin" ? "signup" : "signin");
            setMessage(null);
          }}
        >
          {mode === "signin" ? "Pas encore de compte ? S’inscrire" : "Déjà un compte ? Se connecter"}
        </button>
      </div>
    </main>
  );
}
