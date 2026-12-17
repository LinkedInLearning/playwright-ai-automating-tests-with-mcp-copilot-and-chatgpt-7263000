import { test, expect } from "../../test/fixtures/pageObjects";
import {
  cleanupCreatedBugs,
  createBug,
  logIn,
  uniqueBugTitle,
} from "./helpers";

test.describe("Deleting a fresh bug", () => {
  let createdTitles: string[] = [];
  let targetTitle = "";
  let controlTitle = "";

  test.beforeEach(async ({ page, loginPage, boardPage }, testInfo) => {
    createdTitles = [];
    targetTitle = uniqueBugTitle(
      "target",
      testInfo.workerIndex,
      testInfo.retry
    );
    controlTitle = uniqueBugTitle(
      "control",
      testInfo.workerIndex,
      testInfo.retry
    );
    createdTitles.push(targetTitle, controlTitle);

    await logIn(page, loginPage);
    await createBug(boardPage, targetTitle);
    await createBug(boardPage, controlTitle);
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

  test("deletes only the selected bug and persists after reload", async ({
    boardPage,
  }) => {
    const targetCell = boardPage.bugCell(targetTitle);
    const controlCell = boardPage.bugCell(controlTitle);
    await expect(targetCell).toBeVisible();
    await expect(controlCell).toBeVisible();

    const editDialog = await boardPage.openBug(targetTitle);
    await expect(editDialog.dialog).toBeVisible();
    await editDialog.delete();

    await expect(editDialog.dialog).toBeHidden();
    await expect(targetCell).toHaveCount(0);
    await expect(controlCell).toBeVisible();

    await boardPage.reload();
    await expect(targetCell).toHaveCount(0);
    await expect(controlCell).toBeVisible();
  });
});
