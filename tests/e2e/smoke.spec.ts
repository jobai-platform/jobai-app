import { expect, test } from "@playwright/test";

test("landing page exposes the JobAI value proposition", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", {
      name: /votre recherche d’emploi, pilotée avec précision/i,
    }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: /product manager ai/i })).toBeVisible();
  await expect(page.getByText(/opportunités sélectionnées/i)).toHaveCount(0);
  await expect(page.getByRole("link", { name: /postuler maintenant/i })).toHaveCount(6);
  await expect(page.getByRole("link", { name: /postuler maintenant/i }).first()).toHaveAttribute(
    "href",
    "/login?next=/app/search-agent",
  );
  await expect(page.getByRole("link", { name: /see all our job requests/i })).toHaveAttribute(
    "href",
    "/login?next=/app/search-agent",
  );
  await expect(page.getByRole("link", { name: /créer un compte/i }).first()).toBeVisible();
});

test("protected app skeleton is reachable", async ({ page }) => {
  await page.goto("/app");

  await expect(page.getByRole("heading", { name: /tableau de bord/i })).toBeVisible();
  await expect(page.getByText(/aucune auto-candidature/i)).toBeVisible();
});
