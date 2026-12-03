import { expect, test } from "@playwright/test";

const storedSession = {
  accessToken: "e2e-access-token",
  refreshToken: "e2e-refresh-token",
  user: {
    id: "candidate-demo",
    email: "candidate@sovrum.ch",
    name: "Candidate Demo",
    role: "candidate",
    plan: "freemium",
  },
};

test("Profile Pro checkout keeps Freemium after a canceled Stripe return", async ({ page }) => {
  await page.context().addCookies([
    {
      name: "sovrum_session",
      value: "present",
      domain: "localhost",
      path: "/",
      sameSite: "Lax",
    },
  ]);
  await page.addInitScript((session) => {
    window.sessionStorage.setItem("sovrum.auth.session", JSON.stringify(session));
  }, storedSession);

  await page.goto("/profile?checkout=canceled#subscription");
  await page.getByRole("tab", { name: /souscription/i }).click();

  await expect(page.getByText(/Checkout a été annulé/i)).toBeVisible();
  await expect(page.getByText(/accès Freemium est conservé/i)).toBeVisible();
  await expect(page.getByRole("button", { name: /choisir pro/i })).toBeVisible();
  await expect(page.getByText(/Stripe Checkout/i)).toBeVisible();
});

test("Profile Pro checkout keeps Freemium during pending and exposes timeout-safe context", async ({ page }) => {
  await page.context().addCookies([
    {
      name: "sovrum_session",
      value: "present",
      domain: "localhost",
      path: "/",
      sameSite: "Lax",
    },
  ]);
  await page.addInitScript((session) => {
    window.sessionStorage.setItem("sovrum.auth.session", JSON.stringify(session));
  }, storedSession);

  await page.goto("/profile?checkout=pending#subscription");
  await page.getByRole("tab", { name: /souscription/i }).click();

  await expect(page.getByText(/Paiement en cours de confirmation/i)).toBeVisible();
  await expect(page.getByText(/accès Freemium reste actif/i)).toBeVisible();
  await expect(page.getByRole("button", { name: /retour au profil/i })).toBeVisible();
  await expect(page.getByText(/ton accès Pro est actif/i)).toHaveCount(0);
});

test("Profile Pro checkout exposes the error retry state without losing context", async ({ page }) => {
  await page.context().addCookies([
    {
      name: "sovrum_session",
      value: "present",
      domain: "localhost",
      path: "/",
      sameSite: "Lax",
    },
  ]);
  await page.addInitScript((session) => {
    window.sessionStorage.setItem("sovrum.auth.session", JSON.stringify(session));
  }, storedSession);

  await page.goto("/profile?checkout=error#subscription");
  await page.getByRole("tab", { name: /souscription/i }).click();

  await expect(page.getByText(/Impossible de confirmer le paiement/i)).toBeVisible();
  await expect(page.getByRole("button", { name: /réessayer/i })).toBeVisible();
  await expect(page.getByText(/Stripe Checkout/i)).toBeVisible();
});

test("A success return remains pending when Forge has not confirmed Pro", async ({ page }) => {
  await page.context().addCookies([
    {
      name: "sovrum_session",
      value: "present",
      domain: "localhost",
      path: "/",
      sameSite: "Lax",
    },
  ]);
  await page.addInitScript((session) => {
    window.sessionStorage.setItem("sovrum.auth.session", JSON.stringify(session));
  }, storedSession);

  await page.goto("/profile?checkout=success#subscription");
  await page.getByRole("tab", { name: /souscription/i }).click();

  await expect(page.getByText(/confirmation du webhook Forge en cours/i)).toBeVisible();
  await expect(page.getByText(/accès Freemium reste actif/i)).toBeVisible();
  await expect(page.getByText(/ton accès Pro est actif/i)).toHaveCount(0);
});
