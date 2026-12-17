import { test, expect } from "../../test/fixtures/pageObjects";
import { cleanupBugs, createBug, logIn, uniqueRun } from "./helpers";

test("punctuation normalization matches log-in", async ({
  page,
  request,
  loginPage,
  boardPage,
}, testInfo) => {
  await logIn(loginPage, page);
  const run = uniqueRun(testInfo);
  const loginTitle = await createBug(request, `Login fails after submit ${run}`);
  const punctuationTitle = await createBug(request, `Issue with log-in control ${run}`);
  const nonMatching = await createBug(request, `Password reset is delayed ${run}`);
  await boardPage.reload();

  await boardPage.searchForBugs("login");

  await expect(boardPage.bugCell(loginTitle.title)).toBeVisible();
  await expect(boardPage.bugCell(punctuationTitle.title)).toBeVisible();
  await expect(boardPage.bugCell(nonMatching.title)).toBeHidden();
  await cleanupBugs(request, [loginTitle, punctuationTitle, nonMatching]);
});
