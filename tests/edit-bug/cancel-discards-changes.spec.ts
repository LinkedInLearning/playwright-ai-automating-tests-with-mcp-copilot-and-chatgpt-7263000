import { expect, test } from "../../test/fixtures/pageObjects";
import { openFreshBug, registerFreshBugHooks } from "./helpers";

test.describe("Edit Bug", () => {
  const freshBug = registerFreshBugHooks();

  test("Cancel closes the dialog without saving changes", async ({ boardPage }) => {
    const bug = freshBug();

    // 1. Change the fresh bug's fields, then cancel.
    const dialog = await openFreshBug(boardPage, bug);
    await dialog.titleField.fill(`${bug.title} unsaved`);
    await dialog.severitySelect.selectOption("high");
    await dialog.ownerField.fill("unsaved-owner");
    await dialog.descriptionField.fill("Unsaved description");
    await dialog.cancel();
    await expect(dialog.dialog).toBeHidden();

    // 2. Reopen the bug and verify the original values remain.
    const reopenedDialog = await openFreshBug(boardPage, bug);
    await expect(reopenedDialog.titleField).toHaveValue(bug.title);
    await expect(reopenedDialog.severitySelect).toHaveValue(bug.severity);
    await expect(reopenedDialog.ownerField).toHaveValue(bug.owner);
    await expect(reopenedDialog.descriptionField).toHaveValue(bug.description);
  });
});
