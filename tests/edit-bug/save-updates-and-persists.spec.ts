import { expect, test } from "../../test/fixtures/pageObjects";
import { openFreshBug, registerFreshBugHooks } from "./helpers";

test.describe("Edit Bug", () => {
  const freshBug = registerFreshBugHooks();

  test("saves field changes and persists them after reload", async ({
    boardPage,
  }) => {
    const bug = freshBug();
    // 1. Open the fresh bug and change its editable fields.
    const dialog = await openFreshBug(boardPage, bug);
    const updatedTitle = `${bug.title} updated`;
    const updatedOwner = `${bug.owner}-updated`;
    const updatedDescription = `Updated description for ${bug.title}`;
    await dialog.titleField.fill(updatedTitle);
    await dialog.severitySelect.selectOption("low");
    await dialog.ownerField.fill(updatedOwner);
    await dialog.descriptionField.fill(updatedDescription);

    // 2. Save and verify the board reflects the changes.
    await dialog.save();
    await expect(dialog.dialog).toBeHidden();
    let updatedRow = boardPage.bugRow(updatedTitle);
    await expect(updatedRow).toBeVisible();
    await expect(boardPage.bugSeverityCell(updatedTitle, "LOW")).toBeVisible();
    await expect(
      boardPage.bugOwnerCell(updatedTitle, updatedOwner)
    ).toBeVisible();

    // 3. Reload and verify all saved values, including Description.
    await boardPage.reload();
    updatedRow = boardPage.bugRow(updatedTitle);
    await expect(updatedRow).toBeVisible();
    const savedDialog = await boardPage.openBug(updatedTitle, bug.id);
    await expect(savedDialog.titleField).toHaveValue(updatedTitle);
    await expect(savedDialog.severitySelect).toHaveValue("low");
    await expect(savedDialog.ownerField).toHaveValue(updatedOwner);
    await expect(savedDialog.descriptionField).toHaveValue(updatedDescription);
  });
});
