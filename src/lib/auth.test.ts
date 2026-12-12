import { describe, expect, it } from "vitest";
import { authErrorMessage } from "./auth";

describe("Supabase authentication errors", () => {
  it("explains incorrect credentials", () => {
    expect(authErrorMessage({ code: "invalid_credentials" })).toBe(
      "E-mail ou mot de passe incorrect.",
    );
  });

  it("explains an unconfirmed email address", () => {
    expect(authErrorMessage({ code: "email_not_confirmed" })).toContain(
      "Adresse e-mail non confirmée",
    );
  });

  it("explains an existing account", () => {
    expect(authErrorMessage({ code: "user_already_exists" })).toBe(
      "Un compte existe déjà avec cet e-mail.",
    );
  });

  it("explains an invalid email address", () => {
    expect(authErrorMessage({ code: "email_address_invalid" })).toBe(
      "Adresse e-mail invalide. Vérifiez sa saisie et réessayez.",
    );
  });

  it("explains a weak password", () => {
    expect(authErrorMessage({ code: "weak_password" })).toContain(
      "Mot de passe trop court ou trop faible",
    );
  });

  it("explains rate limiting", () => {
    expect(authErrorMessage({ code: "over_request_rate_limit" })).toBe(
      "Trop de tentatives. Réessayez plus tard.",
    );
  });

  it("explains that confirmation email delivery is temporarily limited", () => {
    expect(authErrorMessage({ code: "over_email_send_rate_limit" })).toBe(
      "L’envoi de l’e-mail de confirmation est temporairement limité. Réessayez plus tard.",
    );
  });
});
