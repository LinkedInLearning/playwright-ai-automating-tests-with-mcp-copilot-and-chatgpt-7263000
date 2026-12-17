import { test, expect } from "../test/fixtures/pageObjects";

test("has title", async ({ page, playwrightDocsHomePage }) => {
  await playwrightDocsHomePage.goto();

  await expect(page).toHaveTitle(/Playwright/);
});

test("get started link", async ({ playwrightDocsHomePage }) => {
  await playwrightDocsHomePage.goto();

  await playwrightDocsHomePage.openGettingStarted();

  await expect(playwrightDocsHomePage.installationHeading).toBeVisible();
});
