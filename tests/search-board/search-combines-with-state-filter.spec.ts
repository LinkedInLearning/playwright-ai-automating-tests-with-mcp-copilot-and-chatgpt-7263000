import { test, expect } from "../../test/fixtures/pageObjects";
import { cleanupBugs, createBug, logIn, uniqueRun } from "./helpers";

test("search combines with the selected state filter", async ({
  page,
  request,
  loginPage,
  boardPage,
}, testInfo) => {
  await logIn(loginPage, page);
  const run = uniqueRun(testInfo);
  const marker = `StateMarker${run}`;
  const openBug = await createBug(request, `Open ${marker}`, { state: "open" });
  const closedBug = await createBug(request, `Closed ${marker}`, { state: "closed" });
  await boardPage.reload();

  await expect(boardPage.bugCell(openBug.title)).toBeVisible();
  await boardPage.showClosedBugs();
  await boardPage.searchForBugs(marker);

  await expect(boardPage.searchField).toHaveValue(marker);
  await expect(boardPage.closedStateButton).toBeVisible();
  await expect(boardPage.bugCell(closedBug.title)).toBeVisible();
  await expect(boardPage.bugCell(openBug.title)).toBeHidden();
  await cleanupBugs(request, [openBug, closedBug]);
});
