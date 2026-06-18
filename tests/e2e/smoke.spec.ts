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

test("unauthenticated users are redirected away from protected candidate routes", async ({ page }) => {
  await page.goto("/overview");

  await expect(page).toHaveURL(/\/login\?next=%2Foverview$/);
  await expect(page.getByRole("heading", { name: /complète ton profil/i })).toHaveCount(0);
});

test("authenticated users can use the protected candidate shell", async ({ page }) => {
  await authenticate(page);

  await page.goto("/overview");

  await expect(
    page.getByRole("heading", { name: /opportunités actives, invitations et soumissions/i }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: /explore/i })).toHaveAttribute(
    "href",
    "/search-agent",
  );
  await expect(page.getByRole("link", { name: "Profil", exact: true })).toHaveAttribute(
    "href",
    "/profile",
  );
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
