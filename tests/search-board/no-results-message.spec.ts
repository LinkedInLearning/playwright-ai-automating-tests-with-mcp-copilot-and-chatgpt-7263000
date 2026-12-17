import { test, expect } from "../../test/fixtures/pageObjects";
import { cleanupBugs, createBug, logIn, uniqueRun } from "./helpers";

test("no matching title shows a no-results message", async ({
  page,
  request,
  loginPage,
  boardPage,
}, testInfo) => {
  await logIn(loginPage, page);
  const run = uniqueRun(testInfo);
  const freshBug = await createBug(request, `Fresh no-results bug ${run}`);
  await boardPage.reload();

  await boardPage.searchForBugs(`Absent query ${run}`);

  await expect(boardPage.searchField).toHaveValue(`Absent query ${run}`);
  await expect(boardPage.noSearchResultsCell).toBeVisible();
  await expect(boardPage.bugCell(freshBug.title)).toBeHidden();
  await cleanupBugs(request, [freshBug]);
});
