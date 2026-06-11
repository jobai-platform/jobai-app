import { expect, test, type Page } from "@playwright/test";

const strongPassword = "SecurePass123!";

async function openEmailForm(page: Page) {
  if (await page.locator('input[name="email"]').isVisible()) {
    return;
  }

  const disclosure = page.getByText("Continuer par email");
  if (await disclosure.isVisible()) {
    await disclosure.click();
  }
}

async function typeInto(page: Page, selector: string, value: string) {
  await page.locator(selector).pressSequentially(value);
}

test.describe("Sprint 1 auth golden paths", () => {
  test.skip(({ isMobile }) => isMobile, "GP auth runs on chromium and webkit desktop only.");

  test("GP1: Register lands on /app without exposing refresh token cookie", async ({ page }) => {
    await page.goto("/register");
    await openEmailForm(page);

    await typeInto(page, 'input[name="firstName"]', "Ada");
    await typeInto(page, 'input[name="lastName"]', "Lovelace");
    await typeInto(page, 'input[name="email"]', "ada.gp1@sovrum.ch");
    await typeInto(page, 'input[name="password"]', strongPassword);
    await typeInto(page, 'input[name="confirmPassword"]', strongPassword);
    await expect(page.getByRole("button", { name: /créer le compte/i })).toBeEnabled();
    await page.getByRole("button", { name: /créer le compte/i }).click();

    await expect(page).toHaveURL(/\/app$/);
    await expect(page.getByRole("heading", { name: /tableau de bord/i })).toBeVisible();
    await expect(page.locator("body")).not.toContainText("fake-session-token");
    await expect.poll(() => page.evaluate(() => document.cookie)).not.toContain("refresh_token");
  });

  test("GP1b: Register sends the username to the backend", async ({ page }) => {
    let registerPayload: Record<string, unknown> | undefined;

    await page.route("**/api/v1/auth/register", async (route) => {
      registerPayload = route.request().postDataJSON() as Record<string, unknown>;
      await route.fulfill({
        contentType: "application/json",
        status: 201,
        body: JSON.stringify({
          access_token: "access-token",
          token_type: "bearer",
          user: {
            id: "candidate-gp1b",
            email: "ada.gp1b@sovrum.ch",
            name: "Ada Lovelace",
            role: "candidate",
            plan: "freemium",
          },
        }),
      });
    });

    await page.goto("/register");
    await openEmailForm(page);

    await typeInto(page, 'input[name="firstName"]', "Ada");
    await typeInto(page, 'input[name="lastName"]', "Lovelace");
    await typeInto(page, 'input[name="username"]', "ada.lovelace");
    await typeInto(page, 'input[name="email"]', "ada.gp1b@sovrum.ch");
    await typeInto(page, 'input[name="password"]', strongPassword);
    await typeInto(page, 'input[name="confirmPassword"]', strongPassword);
    await page.getByRole("button", { name: /créer le compte/i }).click();

    await expect.poll(() => registerPayload).toEqual({
      email: "ada.gp1b@sovrum.ch",
      first_name: "Ada",
      last_name: "Lovelace",
      password: strongPassword,
      username: "ada.lovelace",
    });
  });

  test("GP2: Login lands on /app", async ({ page }) => {
    await page.goto("/login");
    await openEmailForm(page);

    await typeInto(page, 'input[name="email"]', "candidate.gp2@sovrum.ch");
    await typeInto(page, 'input[name="password"]', strongPassword);
    await expect(page.getByRole("button", { name: /se connecter/i })).toBeEnabled();
    await page.getByRole("button", { name: /se connecter/i }).click();

    await expect(page).toHaveURL(/\/app$/);
    await expect(page.getByRole("heading", { name: /tableau de bord/i })).toBeVisible();
  });

  test("GP2b: Login does not refresh a newly issued access token", async ({ page }) => {
    let refreshRequests = 0;

    await page.route("**/api/v1/auth/token", async (route) => {
      await route.fulfill({
        contentType: "application/json",
        status: 200,
        body: JSON.stringify({
          access_token: "fresh-access-token",
          token_type: "bearer",
        }),
      });
    });
    await page.route("**/api/v1/users/me", async (route) => {
      await route.fulfill({
        contentType: "application/json",
        status: 200,
        body: JSON.stringify({
          id: "candidate-gp2b",
          email: "candidate.gp2b@sovrum.ch",
          name: "Candidate GP2b",
          role: "candidate",
          plan: "freemium",
        }),
      });
    });
    await page.route("**/api/v1/auth/refresh", async (route) => {
      refreshRequests += 1;
      await route.fulfill({
        contentType: "application/json",
        status: 401,
        body: JSON.stringify({
          code: "invalid_authentication",
          detail: "Invalid refresh token",
        }),
      });
    });

    await page.goto("/login");
    await openEmailForm(page);
    await typeInto(page, 'input[name="email"]', "candidate.gp2b@sovrum.ch");
    await typeInto(page, 'input[name="password"]', strongPassword);
    await page.getByRole("button", { name: /se connecter/i }).click();

    await expect(page).toHaveURL(/\/app$/);
    await expect(page.getByRole("heading", { name: /tableau de bord/i })).toBeVisible();
    expect(refreshRequests).toBe(0);
  });

  test("GP3: Logout redirects to /login", async ({ page }) => {
    await page.goto("/login");
    await openEmailForm(page);
    await typeInto(page, 'input[name="email"]', "candidate.gp3@sovrum.ch");
    await typeInto(page, 'input[name="password"]', strongPassword);
    await expect(page.getByRole("button", { name: /se connecter/i })).toBeEnabled();
    await page.getByRole("button", { name: /se connecter/i }).click();
    await expect(page).toHaveURL(/\/app$/);

    await page.getByRole("button", { name: /déconnexion/i }).click();

    await expect(page).toHaveURL(/\/login$/);
    await expect.poll(() => page.evaluate(() => document.cookie)).not.toContain("refresh_token");
  });

  test("GP4: protected profile next redirects back after login", async ({ page }) => {
    await page.goto("/app/profile");
    await expect(page).toHaveURL(/\/login\?next=%2Fapp%2Fprofile$/);

    await openEmailForm(page);
    await typeInto(page, 'input[name="email"]', "candidate.gp4@sovrum.ch");
    await typeInto(page, 'input[name="password"]', strongPassword);
    await expect(page.getByRole("button", { name: /se connecter/i })).toBeEnabled();
    await page.getByRole("button", { name: /se connecter/i }).click();

    await expect(page).toHaveURL(/\/app\/profile$/);
    await expect(page.getByRole("heading", { name: /profil candidat/i })).toBeVisible();
  });

  test("GP5: LinkedIn OAuth happy path redirects to app with Freemium toast", async ({ page }) => {
    await page.goto("/login");
    await page.evaluate(() => {
      window.sessionStorage.setItem("state", "linkedin-state");
      window.sessionStorage.setItem("sovrum.auth.oauthState", "linkedin-state");
    });

    await page.goto("/auth/linkedin/callback?code=new-linkedin-user&state=linkedin-state");

    await expect(page).toHaveURL(/\/app$/);
    await expect(page.getByText("Bienvenue, plan Freemium")).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.cookie)).not.toContain("refresh_token");
  });

  test("GP6 Scenario 10: forgot-password shows generic confirmation", async ({ page }) => {
    await page.goto("/forgot-password");

    await typeInto(page, 'input[name="email"]', "candidate.gp6@sovrum.ch");
    await page.getByRole("button", { name: /envoyer le lien de réinitialisation/i }).click();

    await expect(page.getByText("Si un compte existe, un email a été envoyé.")).toBeVisible();
  });

  test("GP6 Scenario 11: reset-password valid token redirects to login", async ({ page }) => {
    await page.goto("/reset-password?token=valid-reset-token");

    await typeInto(page, 'input[name="password"]', strongPassword);
    await typeInto(page, 'input[name="confirmPassword"]', strongPassword);
    await page.getByRole("button", { name: /réinitialiser le mot de passe/i }).click();

    await expect(page).toHaveURL(/\/login$/);
    await expect(
      page.getByText("Mot de passe réinitialisé. Connecte-toi avec ton nouveau mot de passe."),
    ).toBeVisible();
  });

  test("GP6 Scenario 12: reset-password invalid token offers a new request", async ({ page }) => {
    await page.goto("/reset-password?token=expired-token");

    await typeInto(page, 'input[name="password"]', strongPassword);
    await typeInto(page, 'input[name="confirmPassword"]', strongPassword);
    await page.getByRole("button", { name: /réinitialiser le mot de passe/i }).click();

    await expect(page.getByText("Lien expiré ou invalide")).toBeVisible();
    await expect(page.getByRole("link", { name: /demander un nouveau lien/i })).toHaveAttribute(
      "href",
      "/forgot-password",
    );
  });
});
