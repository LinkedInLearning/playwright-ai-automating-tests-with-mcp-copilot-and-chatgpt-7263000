import { test, expect } from "../../test/fixtures/pageObjects";
import {
  cleanupCreatedBugs,
  createBug,
  logIn,
  uniqueBugTitle,
} from "./helpers";

test.describe("Delete button visibility", () => {
  let createdTitles: string[] = [];
  let targetTitle = "";

  test.beforeEach(async ({ page, loginPage, boardPage }, testInfo) => {
    createdTitles = [];
    targetTitle = uniqueBugTitle(
      "button-visible",
      testInfo.workerIndex,
      testInfo.retry
    );
    createdTitles.push(targetTitle);

    await logIn(page, loginPage);
    await createBug(boardPage, targetTitle);
  });

  test.afterEach(async ({ boardPage, createBugDialog, editBugDialog }) => {
    await cleanupCreatedBugs(
      boardPage,
      createBugDialog,
      editBugDialog,
      createdTitles
    );
    createdTitles = [];
  });

  test("shows Delete in the edit modal for a fresh bug", async ({ boardPage }) => {
    const editDialog = await boardPage.openBug(targetTitle);

    await expect(editDialog.dialog).toBeVisible();
    await expect(editDialog.deleteButton).toBeVisible();
  });
});
