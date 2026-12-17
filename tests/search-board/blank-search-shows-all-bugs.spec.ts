import { test, expect } from "../../test/fixtures/pageObjects";
import { cleanupBugs, createBug, logIn, uniqueRun } from "./helpers";

test("blank search shows all open bugs", async ({
  page,
  request,
  loginPage,
  boardPage,
}, testInfo) => {
  await logIn(loginPage, page);
  const run = uniqueRun(testInfo);
  const bugs = [
    await createBug(request, `Blank alpha ${run}`),
    await createBug(request, `Blank bravo ${run}`),
  ];
  await boardPage.reload();

  await expect(boardPage.searchField).toHaveValue("");
  await expect(boardPage.clearSearchButton).toBeHidden();
  for (const bug of bugs) {
    await expect(boardPage.bugCell(bug.title)).toBeVisible();
  }
  await expect(boardPage.noSearchResultsCell).toBeHidden();

  await cleanupBugs(request, bugs);
});
