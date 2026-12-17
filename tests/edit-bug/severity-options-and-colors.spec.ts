import { expect, test } from "../../test/fixtures/pageObjects";
import { openFreshBug, registerFreshBugHooks } from "./helpers";

test.describe("Edit Bug", () => {
  const freshBug = registerFreshBugHooks();

  test("displays matching colors for each severity choice", async ({
    boardPage,
  }) => {
    const bug = freshBug();

    // 1. Open the fresh bug and locate Severity.
    const dialog = await openFreshBug(boardPage, bug);
    const severity = dialog.severitySelect;

    // 2. Select each severity and verify its color.
    const colors = [
      { value: "high", color: "rgb(184, 74, 46)" },
      { value: "mid", color: "rgb(166, 124, 71)" },
      { value: "low", color: "rgb(74, 107, 94)" },
    ];
    for (const { value, color } of colors) {
      await severity.selectOption(value);
      await expect(severity).toHaveValue(value);
      await expect(severity).toHaveCSS("color", color);
    }
  });
});
