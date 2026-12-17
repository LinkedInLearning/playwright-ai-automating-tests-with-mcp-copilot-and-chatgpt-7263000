import { test, expect } from "../../test/fixtures/pageObjects";
import { cleanupBugs, createBug, logIn, uniqueRun } from "./helpers";

test("partial title match excludes non-matches", async ({
  page,
  request,
  loginPage,
  boardPage,
}, testInfo) => {
  await logIn(loginPage, page);
  const run = uniqueRun(testInfo);
  const matching = await createBug(request, `Login fails after submit ${run}`);
  const nonMatching = await createBug(request, `Password reset is delayed ${run}`);
  await boardPage.reload();
  await expect(boardPage.bugCell(matching.title)).toBeVisible();
  await expect(boardPage.bugCell(nonMatching.title)).toBeVisible();

  await boardPage.searchForBugs("fails");

  await expect(boardPage.bugCell(matching.title)).toBeVisible();
  await expect(boardPage.bugCell(nonMatching.title)).toBeHidden();
  await cleanupBugs(request, [matching, nonMatching]);
});
