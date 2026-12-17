import { expect, test } from "../../test/fixtures/pageObjects";
import { openFreshBug, registerFreshBugHooks } from "./helpers";

test.describe("Edit Bug", () => {
  const freshBug = registerFreshBugHooks();

  test("opens a fresh bug and displays its original values", async ({
    boardPage,
  }) => {
    const bug = freshBug();

    // 1. Open the fresh bug from the board.
    const dialog = await openFreshBug(boardPage, bug);
    await expect(dialog.heading).toHaveText(`Edit bug #${bug.id}`);

    // 2. Verify the displayed values and controls.
    const id = dialog.idField;
    const title = dialog.titleField;
    const severity = dialog.severitySelect;
    const state = dialog.stateSelect;
    const owner = dialog.ownerField;
    const description = dialog.descriptionField;

    await expect(id).toHaveValue(String(bug.id));
    await expect(id).toHaveJSProperty("readOnly", true);
    await expect(title).toHaveValue(bug.title);
    await expect(title).toBeEditable();
    await expect(severity).toHaveValue(bug.severity);
    await expect(dialog.severityOptions).toHaveText(["HIGH", "MID", "LOW"]);
    await expect(severity).toBeEditable();
    await expect(state).toHaveValue(bug.state);
    await expect(dialog.stateOptions).toHaveText(["Open", "Closed"]);
    await expect(state).toBeEditable();
    await expect(owner).toHaveValue(bug.owner);
    await expect(owner).toBeEditable();
    await expect(description).toHaveValue(bug.description);
    await expect(description).toBeEditable();
    await expect(dialog.saveButton).toBeDisabled();
  });
});
