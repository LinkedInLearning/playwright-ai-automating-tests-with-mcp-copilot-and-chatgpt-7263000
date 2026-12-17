import { test, expect } from "../../test/fixtures/pageObjects";
import { cleanupBugs, createBug, logIn, uniqueRun } from "./helpers";

test("search preserves ascending title sort", async ({
  page,
  request,
  loginPage,
  boardPage,
}, testInfo) => {
  await logIn(loginPage, page);
  const run = uniqueRun(testInfo);
  const bugs = [
    await createBug(request, `Sortcase charlie ${run}`),
    await createBug(request, `Sortcase alpha ${run}`),
    await createBug(request, `Sortcase bravo ${run}`),
  ];
  await boardPage.reload();

  await boardPage.sortByTitleAscending();
  await boardPage.searchForBugs("sortcase");

  await expect(boardPage.titleSortHeader).toHaveAttribute("aria-sort", "ascending");
  const visibleTitles = await boardPage.visibleTitleCells().allTextContents();
  const expected = [
    `Sortcase alpha ${run}`,
    `Sortcase bravo ${run}`,
    `Sortcase charlie ${run}`,
  ];
  expect(visibleTitles.filter((title) => title.includes("Sortcase"))).toEqual(expected);
  await cleanupBugs(request, bugs);
});
