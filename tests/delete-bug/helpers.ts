import { expect } from "../../test/fixtures/pageObjects";
import type { Page } from "@playwright/test";
import users from "../../users.json" with { type: "json" };
import { BoardPage } from "../pages/BoardPage";
import { CreateBugDialog } from "../pages/CreateBugDialog";
import { EditBugDialog } from "../pages/EditBugDialog";
import { LoginPage } from "../pages/LoginPage";

export async function logIn(page: Page, loginPage: LoginPage) {
  const user = users[0];

  await loginPage.goto();
  await loginPage.login(user.username, user.password);
  await expect(page).toHaveURL(/\/board$/);
}

export function uniqueBugTitle(
  label: string,
  workerIndex: number,
  retry: number
) {
  return `Playwright delete ${label} ${Date.now()}-${workerIndex}-${retry}`;
}

export async function createBug(boardPage: BoardPage, title: string) {
  const dialog = await boardPage.openCreateBugDialog();

  await dialog.fillTitle(title);
  await dialog.selectSeverity("mid");
  await dialog.fillDescription(`Created for delete test: ${title}`);
  await dialog.save();

  await expect(dialog.dialog).toBeHidden();
  await expect(boardPage.bugCell(title)).toBeVisible();
}

export async function cleanupCreatedBugs(
  boardPage: BoardPage,
  createDialog: CreateBugDialog,
  editBugDialog: EditBugDialog,
  titles: string[]
) {
  if (await createDialog.isVisible()) {
    await createDialog.cancel();
  }

  for (const title of titles) {
    if (await editBugDialog.isVisible()) {
      const currentTitle = await editBugDialog.titleField.inputValue();
      if (currentTitle === title) {
        await editBugDialog.delete();
        await expect(editBugDialog.dialog).toBeHidden();
        continue;
      }

      await editBugDialog.cancel();
    }

    const titleCell = boardPage.bugCell(title);
    if ((await titleCell.count()) === 0) {
      continue;
    }

    const dialog = await boardPage.openBug(title);
    await dialog.delete();
    await expect(dialog.dialog).toBeHidden();
    await expect(titleCell).toHaveCount(0);
  }
}
