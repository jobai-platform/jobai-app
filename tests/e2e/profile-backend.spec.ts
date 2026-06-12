import { expect, test, type Page } from "@playwright/test";

const strongPassword = "SecurePass123!";

test.describe("Backend profile flow", () => {
  test.skip(
    ({ browserName }) => browserName !== "chromium",
    "Backend profile smoke currently runs on chromium only.",
  );

  test.skip(
    () => process.env.PLAYWRIGHT_BACKEND !== "1",
    "Set PLAYWRIGHT_BACKEND=1 to run against the real backend.",
  );

  test("registers, edits and persists the candidate profile", async ({ page }) => {
    const unique = Date.now();
    const email = `profile.${unique}@sovrum.ch`;
    const username = `profile${unique}`;

    await page.goto("/register");
    await openEmailForm(page);

    await typeInto(page, 'input[name="firstName"]', "Ada");
    await typeInto(page, 'input[name="lastName"]', "Lovelace");
    await typeInto(page, 'input[name="email"]', email);
    await typeInto(page, 'input[name="username"]', username);
    await typeInto(page, 'input[name="password"]', strongPassword);
    await typeInto(page, 'input[name="confirmPassword"]', strongPassword);
    await page.getByRole("button", { name: /créer le compte/i }).click();

    await expect(page).toHaveURL(/\/app$/);

    await page.goto("/app/profile");
    await expect(page.getByRole("heading", { name: /profil candidat/i })).toBeVisible();

    await page.getByRole("button", { name: /modifier le profil/i }).click();
    await typeInto(page, 'input[name="currentTitle"]', "Lead AI Product Manager");
    await typeInto(page, 'input[name="yearsOfExperience"]', "9");
    await typeInto(page, 'input[name="skills"]', "ai product, workflow design, product strategy");
    await typeInto(page, 'input[name="desiredSalaryMin"]', "145000");
    await typeInto(page, 'input[name="desiredSalaryMax"]', "170000");
    await typeInto(page, 'input[name="preferredLocations"]', "Lausanne, Remote");
    await page.getByRole("button", { name: /hybride/i }).click();

    const bio = page.locator('textarea[name="bio"]');
    await bio.fill("Lead product profile used to validate the backend wiring.");
    await page.getByRole("button", { name: /enregistrer le profil/i }).click();

    await expect(page.getByRole("heading", { name: "Lead AI Product Manager" })).toBeVisible();
    await expect(page.getByText("9 ans", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("ai product", { exact: true }).first()).toBeVisible();
    await expect(page.getByRole("heading", { name: /signaux de matching/i })).toBeVisible();
    await expect(
      page.getByText("Aucune analyse n’est encore disponible pour ce profil.", { exact: true }).first(),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /sections candidates à brancher/i }),
    ).toBeVisible();

    await page.getByRole("button", { name: /indexer le profil/i }).click({ force: true });

    await page.reload();
    await expect(page.getByRole("heading", { name: "Lead AI Product Manager" })).toBeVisible();
    await expect(
      page.getByText("Lead product profile used to validate the backend wiring.", { exact: true }).first(),
    ).toBeVisible();
  });
});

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
