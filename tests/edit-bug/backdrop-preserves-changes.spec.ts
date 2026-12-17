import { expect, test } from "../../test/fixtures/pageObjects";
import { openFreshBug, registerFreshBugHooks } from "./helpers";

test.describe("Edit Bug", () => {
  const freshBug = registerFreshBugHooks();

  test("backdrop click keeps the dialog and edits open", async ({ boardPage }) => {
    const bug = freshBug();

    // 1. Enter a draft value and click outside the modal.
    const dialog = await openFreshBug(boardPage, bug);
    const title = dialog.titleField;
    const draftTitle = `${bug.title} draft`;
    await title.fill(draftTitle);
    await dialog.clickBackdrop();

    // 2. Verify the modal and draft value remain.
    await expect(dialog.dialog).toBeVisible();
    await expect(title).toHaveValue(draftTitle);
    await expect(dialog.saveButton).toBeEnabled();

    // 3. Discard the draft.
    await dialog.cancel();
    await expect(dialog.dialog).toBeHidden();
  });
});
