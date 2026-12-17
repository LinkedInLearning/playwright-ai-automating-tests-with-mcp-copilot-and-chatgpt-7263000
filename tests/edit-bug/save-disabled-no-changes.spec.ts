import { expect, test } from "../../test/fixtures/pageObjects";
import { openFreshBug, registerFreshBugHooks } from "./helpers";

test.describe("Edit Bug", () => {
  const freshBug = registerFreshBugHooks();

  test("Save is disabled when no fields have changed", async ({ boardPage }) => {
    const bug = freshBug();

    // 1. Open the fresh bug without changing any fields.
    const dialog = await openFreshBug(boardPage, bug);

    // 2. Verify Save remains disabled.
    await expect(dialog.saveButton).toBeDisabled();
  });
});
