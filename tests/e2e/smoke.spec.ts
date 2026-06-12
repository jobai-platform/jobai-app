import { expect, test, type Page } from "@playwright/test";

const sessionMarkerCookie = "sovrum_session";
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

async function authenticate(page: Page) {
  await page.context().addCookies([
    {
      name: sessionMarkerCookie,
      value: "present",
      domain: "localhost",
      path: "/",
      sameSite: "Lax",
    },
  ]);
  await page.addInitScript((session) => {
    window.sessionStorage.setItem("sovrum.auth.session", JSON.stringify(session));
  }, storedSession);
}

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

test("unauthenticated users are redirected away from protected app routes", async ({ page }) => {
  await page.goto("/app");

  await expect(page).toHaveURL(/\/login\?next=%2Fapp$/);
  await expect(page.getByRole("heading", { name: /tableau de bord/i })).toHaveCount(0);
});

test("authenticated users can use the protected app shell", async ({ page }) => {
  await authenticate(page);

  await page.goto("/app");

  await expect(page.getByRole("heading", { name: /tableau de bord/i })).toBeVisible();
  await expect(page.getByText(/aucune auto-candidature/i)).toBeVisible();
  await expect(page.getByRole("link", { name: /profil/i })).toHaveAttribute(
    "href",
    "/app/profile",
  );
  await expect(page.getByRole("link", { name: /searchagent/i })).toHaveAttribute(
    "href",
    "/app/search-agent",
  );
  await expect(page.getByRole("heading", { name: /preview vercel/i })).toBeVisible();
  await expect(page.getByText(/aucun preview vercel n’est exposé en local/i)).toBeVisible();
  await expect(page.locator("body")).not.toContainText("e2e-access-token");
});

test("theme controls update the active theme", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("button", { name: /sombre/i }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  await page.getByRole("button", { name: /clair/i }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

  await page.getByRole("button", { name: /système/i }).click();
  await expect(page.getByRole("button", { name: /système/i })).toHaveAttribute("aria-pressed", "true");
});
