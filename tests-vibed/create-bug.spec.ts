import { expect, test } from "@playwright/test";
import users from "../users.json" with { type: "json" };

test("user can log in and create a bug", async ({ page }) => {
  const user = users[0];
  const bugTitle = `Playwright-created bug ${Date.now()}`;

  await page.goto("/login");
  await page.getByLabel("Username").fill(user.username);
  await page.getByLabel("Password").fill(user.password);
  await page.getByRole("button", { name: "Login" }).click();

  await expect(page).toHaveURL(/\/board$/);
  await page.getByRole("button", { name: "New Bug" }).click();

  const bugDialog = page.getByRole("dialog");
  await expect(bugDialog).toBeVisible();
  await bugDialog.getByLabel("Title").fill(bugTitle);
  await bugDialog.getByLabel("Severity").selectOption("high");
  await bugDialog.getByLabel("Owner").fill(user.username);
  await bugDialog
    .getByLabel("Description")
    .fill("Bug created by the Playwright end-to-end test.");
  await bugDialog.getByRole("button", { name: "Save" }).click();

  await expect(bugDialog).toBeHidden();
  await expect(
    page.getByRole("cell", { name: bugTitle, exact: true })
  ).toBeVisible();
});
