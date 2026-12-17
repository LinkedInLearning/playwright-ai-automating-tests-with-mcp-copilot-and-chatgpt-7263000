import { expect, test } from "../../test/fixtures/pageObjects";
import { openFreshBug, registerFreshBugHooks } from "./helpers";

test.describe("Edit Bug", () => {
  const freshBug = registerFreshBugHooks();

  test("Save is disabled when Owner is blank", async ({ boardPage }) => {
    const bug = freshBug();

    // 1. Open the fresh bug and clear Owner.
    const dialog = await openFreshBug(boardPage, bug);
    await dialog.ownerField.fill("");

    // 2. Verify Save is disabled.
    await expect(dialog.saveButton).toBeDisabled();
  });
});
