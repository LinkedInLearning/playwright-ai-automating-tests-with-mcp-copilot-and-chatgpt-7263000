import {
  expect,
  test,
  type TestInfo,
} from "../../test/fixtures/pageObjects";
import type { Page } from "@playwright/test";
import users from "../../users.json" with { type: "json" };
import { BoardPage } from "../pages/BoardPage";
import type { LoginPage } from "../pages/LoginPage";
import type { EditBugDialog } from "../pages/EditBugDialog";

export interface FreshBug {
  id: number;
  title: string;
  severity: string;
  owner: string;
  description: string;
  state: string;
}

async function logIn(page: Page, loginPage: LoginPage) {
  const user = users[0];

  await loginPage.goto();
  await loginPage.login(user.username, user.password);
  await expect(page).toHaveURL(/\/board$/);
}

function uniqueBugTitle(testInfo: TestInfo) {
  return `Playwright edit ${testInfo.workerIndex}-${testInfo.retry}-${Date.now()}`;
}

async function createFreshBug(
  page: Page,
  boardPage: BoardPage,
  title: string,
  onCreated: (bug: FreshBug) => void
) {
  const dialog = await boardPage.openCreateBugDialog();

  await dialog.fillTitle(title);
  await dialog.selectSeverity("mid");
  await dialog.fillDescription(`Created for edit bug test: ${title}`);
  const owner = await dialog.ownerField.inputValue();
  const createResponse = page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname === "/api/bugs" &&
      response.request().method() === "POST"
  );
  await dialog.save();

  const response = await createResponse;
  expect(response.ok(), "Creating the fresh test bug should succeed").toBe(
    true
  );
  const payload: unknown = await response.json();
  if (
    typeof payload !== "object" ||
    payload === null ||
    !("id" in payload) ||
    typeof payload.id !== "number" ||
    !Number.isInteger(payload.id)
  ) {
    throw new Error("Create-bug response did not contain a numeric bug ID");
  }

  const bug: FreshBug = {
    id: payload.id,
    title,
    severity: "mid",
    owner,
    description: `Created for edit bug test: ${title}`,
    state: "open",
  };
  onCreated(bug);

  await expect(dialog.dialog).toBeHidden();
  await expect(boardPage.bugCell(title)).toBeVisible();
  return bug;
}

export function registerFreshBugHooks() {
  let freshBug: FreshBug | undefined;

  test.beforeEach(async ({ page, loginPage, boardPage }, testInfo) => {
    freshBug = undefined;
    await logIn(page, loginPage);
    await createFreshBug(page, boardPage, uniqueBugTitle(testInfo), (bug) => {
      freshBug = bug;
    });
  });

  test.afterEach(async ({ request }) => {
    if (!freshBug) return;

    const response = await request.delete(`/api/bugs/${freshBug.id}`);
    expect(
      response.ok(),
      `Cleaning up fresh bug ${freshBug.id} should succeed`
    ).toBe(true);
    freshBug = undefined;
  });

  return () => {
    if (!freshBug) {
      throw new Error("The fresh test bug was not created");
    }
    return freshBug;
  };
}

export async function openFreshBug(
  boardPage: BoardPage,
  bug: FreshBug
): Promise<EditBugDialog> {
  await expect(boardPage.bugCell(bug.title)).toBeVisible();
  const dialog = await boardPage.openBug(bug.title, bug.id);
  await expect(dialog.dialog).toBeVisible();
  return dialog;
}
