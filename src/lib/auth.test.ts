import { describe, expect, it } from "vitest";
import { authErrorMessage, authLinkError, isRecoveryLink, passwordError } from "./auth";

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

  it("explains that email delivery is temporarily limited", () => {
    expect(authErrorMessage({ code: "over_email_send_rate_limit" })).toBe(
      "L’envoi d’e-mails est temporairement limité. Réessayez plus tard.",
    );
  });
});

describe("New password rules", () => {
  it("refuses fewer than 8 characters", () => {
    expect(passwordError("Abc123")).toContain("au moins 8 caractères");
  });

  it("requires a lowercase letter, an uppercase letter and a digit", () => {
    expect(passwordError("ABCDEFG1")).toContain("minuscule");
    expect(passwordError("abcdefg1")).toContain("majuscule");
    expect(passwordError("Abcdefgh")).toContain("chiffre");
  });

  it("accepts 8 characters with a lowercase letter, an uppercase letter and a digit", () => {
    expect(passwordError("Abcdefg1")).toBeNull();
  });
});

describe("E-mail links", () => {
  it("recognises a password recovery link", () => {
    expect(isRecoveryLink("#access_token=abc&type=recovery")).toBe(true);
    expect(isRecoveryLink("#access_token=abc&type=signup")).toBe(false);
    expect(isRecoveryLink("")).toBe(false);
  });

  it("explains an expired link and stays silent without an error", () => {
    expect(authLinkError("#error=access_denied&error_code=otp_expired")).toContain("expiré");
    expect(authLinkError("#access_token=abc&type=signup")).toBeNull();
  });
});
