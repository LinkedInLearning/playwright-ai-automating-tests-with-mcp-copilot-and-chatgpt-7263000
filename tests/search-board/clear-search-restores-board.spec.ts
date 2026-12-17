import { test, expect } from "../../test/fixtures/pageObjects";
import { cleanupBugs, createBug, logIn, uniqueRun } from "./helpers";

test("clear search restores the visible open bugs", async ({
  page,
  request,
  loginPage,
  boardPage,
}, testInfo) => {
  await logIn(loginPage, page);
  const run = uniqueRun(testInfo);
  const matching = await createBug(request, `Clear matching title ${run}`);
  const hidden = await createBug(request, `Clear hidden title ${run}`);
  await boardPage.reload();

  await boardPage.searchForBugs("Clear matching");
  await expect(boardPage.bugCell(matching.title)).toBeVisible();
  await expect(boardPage.bugCell(hidden.title)).toBeHidden();
  await expect(boardPage.clearSearchButton).toBeVisible();

  await boardPage.clearSearch();

  await expect(boardPage.searchField).toHaveValue("");
  await expect(boardPage.clearSearchButton).toBeHidden();
  await expect(boardPage.bugCell(matching.title)).toBeVisible();
  await expect(boardPage.bugCell(hidden.title)).toBeVisible();
  await expect(boardPage.noSearchResultsCell).toBeHidden();
  await cleanupBugs(request, [matching, hidden]);
});
