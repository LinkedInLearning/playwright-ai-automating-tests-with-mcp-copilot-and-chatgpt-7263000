import { expect, test } from "../../test/fixtures/pageObjects";
import { openFreshBug, registerFreshBugHooks } from "./helpers";

test.describe("Edit Bug", () => {
  const freshBug = registerFreshBugHooks();

  test("X closes the dialog without saving changes", async ({ boardPage }) => {
    const bug = freshBug();

    // 1. Change a field and close the dialog with X.
    const dialog = await openFreshBug(boardPage, bug);
    await dialog.titleField.fill(`${bug.title} unsaved`);
    await dialog.close();
    await expect(dialog.dialog).toBeHidden();

    // 2. Reopen the bug and verify the original title remains.
    const reopenedDialog = await openFreshBug(boardPage, bug);
    await expect(reopenedDialog.titleField).toHaveValue(bug.title);
  });
});
