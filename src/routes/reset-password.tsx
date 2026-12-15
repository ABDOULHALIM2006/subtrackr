import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { AuthCard } from "@/components/auth-screen";
import {
  PASSWORD_RULES,
  authErrorMessage,
  authLinkError,
  initialAuthHash,
  isRecoveryLink,
  passwordError,
} from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const title = "Nouveau mot de passe · SubTrackr";
const description = "Choisissez un nouveau mot de passe pour votre compte SubTrackr.";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [state, setState] = useState<"checking" | "form" | "invalid">("checking");
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    // Only a session opened by a recovery e-mail link may set a password here.
    supabase.auth.getSession().then(({ data }) => {
      setState(data.session && isRecoveryLink(initialAuthHash) ? "form" : "invalid");
    });
  }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const password = String(data.get("password"));
    const weak = passwordError(password);
    if (weak) return setMessage(weak);
    if (password !== String(data.get("confirm"))) {
      return setMessage("Les deux mots de passe ne correspondent pas.");
    }
    setBusy(true);
    setMessage(null);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) return setMessage(authErrorMessage(error));
    toast.success("Mot de passe mis à jour.");
    await navigate({ to: "/", replace: true });
  }

  if (state === "checking") return null;

  if (state === "invalid") {
    return (
      <AuthCard
        title="Lien non valide"
        subtitle={
          authLinkError(initialAuthHash) ??
          "Ce lien a expiré ou a déjà été utilisé. Demandez-en un nouveau."
        }
      >
        <Link to="/" className="mt-6 block text-center text-xs font-semibold text-primary">
          Retour à SubTrackr
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Nouveau mot de passe" subtitle="Choisissez un nouveau mot de passe.">
      <form onSubmit={submit} noValidate className="mt-6 space-y-4">
        <div className="space-y-2">
          <Label htmlFor="password">Nouveau mot de passe</Label>
          <Input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="new-password"
            aria-describedby="password-rules"
          />
          <p id="password-rules" className="text-xs text-muted-foreground">
            {PASSWORD_RULES}
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirm">Confirmer le mot de passe</Label>
          <Input id="confirm" name="confirm" type="password" required autoComplete="new-password" />
        </div>
        {message && (
          <p role="alert" aria-live="polite" className="text-xs text-muted-foreground">
            {message}
          </p>
        )}
        <Button type="submit" className="w-full" disabled={busy}>
          Enregistrer le mot de passe
        </Button>
      </form>
    </AuthCard>
  );
}
