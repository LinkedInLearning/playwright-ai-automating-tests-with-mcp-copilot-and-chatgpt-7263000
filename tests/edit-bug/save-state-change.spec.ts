import { expect, test } from "../../test/fixtures/pageObjects";
import { openFreshBug, registerFreshBugHooks } from "./helpers";

test.describe("Edit Bug", () => {
  const freshBug = registerFreshBugHooks();

  test("saves a State change and persists it", async ({ boardPage }) => {
    const bug = freshBug();

    // 1. Open the fresh Open bug and change State to Closed.
    const dialog = await openFreshBug(boardPage, bug);
    await dialog.stateSelect.selectOption("closed");
    await dialog.save();
    await expect(dialog.dialog).toBeHidden();
    await expect(boardPage.bugCell(bug.title)).toHaveCount(0);

    // 2. Find the bug with Closed selected, including after reload.
    await boardPage.showClosedBugs();
    let row = boardPage.bugRow(bug.title);
    await expect(row).toBeVisible();
    await boardPage.reload();
    await boardPage.showClosedBugs();
    row = boardPage.bugRow(bug.title);
    await expect(row).toBeVisible();

    // 3. Reopen the bug and verify the saved State.
    const savedDialog = await boardPage.openBug(bug.title, bug.id);
    await expect(savedDialog.stateSelect).toHaveValue("closed");
  });
});
