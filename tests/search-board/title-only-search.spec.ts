import { test, expect } from "../../test/fixtures/pageObjects";
import { cleanupBugs, createBug, logIn, uniqueRun } from "./helpers";

test("search does not match descriptions or owners", async ({
  page,
  request,
  loginPage,
  boardPage,
}, testInfo) => {
  await logIn(loginPage, page);
  const run = uniqueRun(testInfo);
  const descriptionMarker = `DescriptionMarker${run}`;
  const ownerMarker = `OwnerMarker${run}`;
  const descriptionBug = await createBug(request, `Unrelated description title ${run}`, {
    description: descriptionMarker,
  });
  const ownerBug = await createBug(request, `Unrelated owner title ${run}`, {
    owner: ownerMarker,
  });
  await boardPage.reload();

  await boardPage.searchForBugs(descriptionMarker);
  await expect(boardPage.noSearchResultsCell).toBeVisible();
  await expect(boardPage.bugCell(descriptionBug.title)).toBeHidden();
  await expect(boardPage.bugCell(ownerBug.title)).toBeHidden();

  await boardPage.searchForBugs(ownerMarker);
  await expect(boardPage.noSearchResultsCell).toBeVisible();
  await expect(boardPage.bugCell(descriptionBug.title)).toBeHidden();
  await expect(boardPage.bugCell(ownerBug.title)).toBeHidden();

  await cleanupBugs(request, [descriptionBug, ownerBug]);
});
