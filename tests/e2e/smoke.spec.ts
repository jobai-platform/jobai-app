import { expect, test } from "@playwright/test";

test("landing page exposes the Sovrum value proposition", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", {
      name: /ton agent ia qui cherche ton prochain job/i,
    }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: /chef de produit ia/i }).first()).toBeVisible();
  await expect(page.getByText(/opportunités sélectionnées/i)).toHaveCount(0);
  await expect(page.getByRole("link", { name: /analyser ce poste/i })).toHaveCount(6);
  await expect(page.getByRole("link", { name: /analyser ce poste/i }).first()).toHaveAttribute("href", "/register");
  await expect(page.getByRole("link", { name: /explorer les opportunités/i })).toHaveAttribute("href", "/register");
  await expect(page.getByRole("link", { name: /créer mon agent/i })).toHaveAttribute("href", "/register");
});

test("protected app skeleton is reachable", async ({ page }) => {
  await page.goto("/app");

  await expect(page.getByRole("heading", { name: /tableau de bord/i })).toBeVisible();
  await expect(page.getByText(/aucune auto-candidature/i)).toBeVisible();
});

test("profile theme controls update the active theme", async ({ page }) => {
  await page.goto("/app/profile");

  await page.getByText("Sombre").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  await page.getByText("Clair").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

  await page.getByText("Système").click();
  await expect(page.getByRole("radio", { name: /système/i })).toBeChecked();
});
