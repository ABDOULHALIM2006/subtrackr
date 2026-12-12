type SupabaseAuthError = {
  code?: string | undefined;
  message?: string | undefined;
};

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
      return "Mot de passe trop court ou trop faible. Utilisez au moins 6 caractères.";
    case "over_request_rate_limit":
      return "Trop de tentatives. Réessayez plus tard.";
    case "over_email_send_rate_limit":
      return "L’envoi de l’e-mail de confirmation est temporairement limité. Réessayez plus tard.";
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
    return "Mot de passe trop court ou trop faible. Utilisez au moins 6 caractères.";
  }
  if (message.includes("rate limit")) {
    return "Trop de tentatives. Réessayez plus tard.";
  }
  return "L’opération a échoué. Vérifiez vos informations et réessayez.";
}
