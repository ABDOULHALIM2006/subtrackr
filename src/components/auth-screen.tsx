import { useState, type FormEvent, type ReactNode } from "react";
import { Wallet } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import {
  PASSWORD_RULES,
  authErrorMessage,
  authLinkError,
  initialAuthHash,
  passwordError,
} from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Mode = "signin" | "signup" | "forgot";

const titles: Record<Mode, string> = {
  signin: "Connexion",
  signup: "Créer un compte",
  forgot: "Mot de passe oublié",
};
const subtitles: Record<Mode, string> = {
  signin: "Retrouvez vos abonnements en toute sécurité.",
  signup: "Retrouvez vos abonnements en toute sécurité.",
  forgot: "Recevez un lien par e-mail pour choisir un nouveau mot de passe.",
};
const actions: Record<Mode, string> = {
  signin: "Se connecter",
  signup: "S’inscrire",
  forgot: "Envoyer le lien",
};

export function AuthCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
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
        <h1 className="text-lg font-bold">{title}</h1>
        <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
        {children}
      </div>
    </main>
  );
}

export function AuthScreen() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("signin");
  const [message, setMessage] = useState<string | null>(() => authLinkError(initialAuthHash));
  const [unconfirmedEmail, setUnconfirmedEmail] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function switchMode(next: Mode) {
    setMode(next);
    setMessage(null);
    setUnconfirmedEmail(null);
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email")).trim();
    const password = String(data.get("password") ?? "");
    setMessage(null);
    setUnconfirmedEmail(null);

    if (mode === "signup") {
      const weak = passwordError(password);
      if (weak) {
        setMessage(weak);
        return;
      }
    }

    setBusy(true);
    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setMessage(authErrorMessage(error));
        if (error.code === "email_not_confirmed") setUnconfirmedEmail(email);
      } else await navigate({ to: "/" });
    } else if (mode === "signup") {
      const { data: res, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: window.location.origin },
      });
      if (error) setMessage(authErrorMessage(error));
      else if (!res.session) {
        setMessage("Compte créé. Confirmez votre adresse via l’e-mail reçu, puis connectez-vous.");
        setUnconfirmedEmail(email);
      }
    } else {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      setMessage(
        error
          ? authErrorMessage(error)
          : "Si un compte existe avec cette adresse, un e-mail contenant un lien de réinitialisation vient de lui être envoyé.",
      );
    }
    setBusy(false);
  }

  async function resendConfirmation() {
    if (!unconfirmedEmail) return;
    setBusy(true);
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: unconfirmedEmail,
      options: { emailRedirectTo: window.location.origin },
    });
    setMessage(
      error
        ? authErrorMessage(error)
        : "E-mail de confirmation renvoyé. Pensez à vérifier vos courriers indésirables.",
    );
    setBusy(false);
  }

  return (
    <AuthCard title={titles[mode]} subtitle={subtitles[mode]}>
      <form onSubmit={submit} noValidate={mode === "signup"} className="mt-6 space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">E-mail</Label>
          <Input id="email" name="email" type="email" required autoComplete="email" />
        </div>
        {mode !== "forgot" && (
          <div className="space-y-2">
            <Label htmlFor="password">Mot de passe</Label>
            <Input
              id="password"
              name="password"
              type="password"
              required
              aria-describedby={mode === "signup" ? "password-rules" : undefined}
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
            />
            {mode === "signup" && (
              <p id="password-rules" className="text-xs text-muted-foreground">
                {PASSWORD_RULES}
              </p>
            )}
            {mode === "signin" && (
              <button
                type="button"
                className="text-xs font-semibold text-primary"
                onClick={() => switchMode("forgot")}
              >
                Mot de passe oublié ?
              </button>
            )}
          </div>
        )}
        {message && (
          <p role="alert" aria-live="polite" className="text-xs text-muted-foreground">
            {message}
          </p>
        )}
        {unconfirmedEmail && (
          <button
            type="button"
            className="text-xs font-semibold text-primary disabled:opacity-50"
            disabled={busy}
            onClick={resendConfirmation}
          >
            Renvoyer l’e-mail de confirmation
          </button>
        )}
        <Button type="submit" className="w-full" disabled={busy}>
          {actions[mode]}
        </Button>
      </form>
      <button
        type="button"
        className="mt-4 w-full text-center text-xs font-semibold text-primary"
        onClick={() => switchMode(mode === "signin" ? "signup" : "signin")}
      >
        {mode === "signin"
          ? "Pas encore de compte ? S’inscrire"
          : mode === "signup"
            ? "Déjà un compte ? Se connecter"
            : "Retour à la connexion"}
      </button>
    </AuthCard>
  );
}
