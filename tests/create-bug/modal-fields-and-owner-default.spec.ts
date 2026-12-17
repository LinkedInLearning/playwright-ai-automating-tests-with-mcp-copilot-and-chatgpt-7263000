import { test, expect } from "../../test/fixtures/pageObjects";
import users from "../../users.json" with { type: "json" };

test("create-bug modal exposes fields and defaults owner to signed-in user", async ({
  page,
  loginPage,
  boardPage,
}) => {
  const user = users[0];

  await loginPage.goto();
  await loginPage.login(user.username, user.password);

  await expect(page).toHaveURL(/\/board$/);
  await expect(boardPage.logoutButton).toBeVisible();

  const createBugDialog = await boardPage.openCreateBugDialog();

  await expect(createBugDialog.dialog).toBeVisible();
  await expect(createBugDialog.titleField).toBeVisible();
  await expect(createBugDialog.severitySelect).toBeVisible();
  await expect(createBugDialog.ownerField).toBeVisible();
  await expect(createBugDialog.descriptionField).toBeVisible();
  await expect(createBugDialog.saveButton).toBeVisible();
  await expect(createBugDialog.cancelButton).toBeVisible();
  await expect(createBugDialog.closeButton).toBeVisible();

  await expect(createBugDialog.ownerField).toHaveValue(user.username);

  await expect(createBugDialog.severityOptions).toHaveText([
    "HIGH",
    "MID",
    "LOW",
  ]);
  await expect(createBugDialog.severitySelect).toHaveValue("mid");
});
