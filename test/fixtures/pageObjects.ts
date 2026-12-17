import { test as base, expect } from "@playwright/test";
import { BoardPage } from "../../tests/pages/BoardPage";
import { CreateBugDialog } from "../../tests/pages/CreateBugDialog";
import { EditBugDialog } from "../../tests/pages/EditBugDialog";
import { LoginPage } from "../../tests/pages/LoginPage";
import { PlaywrightDocsHomePage } from "../../tests/pages/PlaywrightDocsHomePage";

type PageObjectFixtures = {
  loginPage: LoginPage;
  boardPage: BoardPage;
  createBugDialog: CreateBugDialog;
  editBugDialog: EditBugDialog;
  playwrightDocsHomePage: PlaywrightDocsHomePage;
};

export const test = base.extend<PageObjectFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  boardPage: async ({ page }, use) => {
    await use(new BoardPage(page));
  },
  createBugDialog: async ({ page }, use) => {
    await use(new CreateBugDialog(page));
  },
  editBugDialog: async ({ page }, use) => {
    await use(new EditBugDialog(page));
  },
  playwrightDocsHomePage: async ({ page }, use) => {
    await use(new PlaywrightDocsHomePage(page));
  },
});

export { expect };
