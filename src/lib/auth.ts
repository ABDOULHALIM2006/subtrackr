type SupabaseAuthError = {
  code?: string | undefined;
  message?: string | undefined;
};

export const PASSWORD_RULES =
  "Au moins 8 caractères, avec une majuscule, une minuscule et un chiffre.";

const WEAK_PASSWORD = `Mot de passe trop court ou trop faible. ${PASSWORD_RULES}`;
const EMAIL_LIMIT = "L’envoi d’e-mails est temporairement limité. Réessayez plus tard.";

/** Returns the French reason a new password is refused, or null when it is strong enough. */
export function passwordError(password: string): string | null {
  if (password.length < 8) return "Le mot de passe doit contenir au moins 8 caractères.";
  if (!/[a-z]/.test(password)) return "Le mot de passe doit contenir une lettre minuscule.";
  if (!/[A-Z]/.test(password)) return "Le mot de passe doit contenir une lettre majuscule.";
  if (!/[0-9]/.test(password)) return "Le mot de passe doit contenir un chiffre.";
  return null;
}

/** The URL fragment the page was opened with, read before Supabase clears it. */
export const initialAuthHash = typeof window === "undefined" ? "" : window.location.hash;

export function isRecoveryLink(hash: string): boolean {
  return new URLSearchParams(hash.replace(/^#/, "")).get("type") === "recovery";
}

/** Returns a French message when an e-mail link came back with an error, otherwise null. */
export function authLinkError(hash: string): string | null {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  if (!params.get("error") && !params.get("error_code")) return null;
  if (params.get("error_code") === "otp_expired") {
    return "Ce lien a expiré ou a déjà été utilisé. Demandez-en un nouveau.";
  }
  return "Ce lien n’est pas valide. Demandez-en un nouveau.";
}

export function authErrorMessage(error: SupabaseAuthError): string {
  switch (error.code) {
    case "invalid_credentials":
      return "E-mail ou mot de passe incorrect.";
    case "email_not_confirmed":
      return "Adresse e-mail non confirmée. Consultez l’e-mail reçu pour activer votre compte.";
    case "user_already_exists":
      return "Un compte existe déjà avec cet e-mail.";
    case "email_address_invalid":
      return "Adresse e-mail invalide. Vérifiez sa saisie et réessayez.";
    case "weak_password":
      return WEAK_PASSWORD;
    case "same_password":
      return "Le nouveau mot de passe doit être différent de l’ancien.";
    case "over_request_rate_limit":
      return "Trop de tentatives. Réessayez plus tard.";
    case "over_email_send_rate_limit":
      return EMAIL_LIMIT;
    default:
      break;
  }

  const message = error.message?.toLowerCase() ?? "";
  if (message.includes("invalid login credentials")) {
    return "E-mail ou mot de passe incorrect.";
  }
  if (message.includes("email not confirmed")) {
    return "Adresse e-mail non confirmée. Consultez l’e-mail reçu pour activer votre compte.";
  }
  if (message.includes("already registered")) {
    return "Un compte existe déjà avec cet e-mail.";
  }
  if (message.includes("password")) {
    return WEAK_PASSWORD;
  }
  if (message.includes("rate limit")) {
    return "Trop de tentatives. Réessayez plus tard.";
  }
  return "L’opération a échoué. Vérifiez vos informations et réessayez.";
}
