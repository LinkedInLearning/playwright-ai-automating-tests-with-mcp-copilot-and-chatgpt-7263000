import type { Locator, Page } from "@playwright/test";

export class EditBugDialog {
  readonly dialog: Locator;
  readonly heading: Locator;
  readonly idField: Locator;
  readonly titleField: Locator;
  readonly severitySelect: Locator;
  readonly severityOptions: Locator;
  readonly stateSelect: Locator;
  readonly stateOptions: Locator;
  readonly ownerField: Locator;
  readonly descriptionField: Locator;
  readonly saveButton: Locator;
  readonly cancelButton: Locator;
  readonly closeButton: Locator;
  readonly deleteButton: Locator;

  constructor(
    private readonly page: Page,
    bugId?: number
  ) {
    const name = bugId ? `Edit bug #${bugId}` : /^Edit bug #\d+$/;
    this.dialog = page.getByRole("dialog", { name });
    this.heading = this.dialog.getByRole("heading");
    this.idField = this.dialog.getByRole("textbox", { name: "ID" });
    this.titleField = this.dialog.getByRole("textbox", { name: "Title" });
    this.severitySelect = this.dialog.getByRole("combobox", {
      name: "Severity",
    });
    this.severityOptions = this.severitySelect.getByRole("option");
    this.stateSelect = this.dialog.getByRole("combobox", { name: "State" });
    this.stateOptions = this.stateSelect.getByRole("option");
    this.ownerField = this.dialog.getByRole("textbox", { name: "Owner" });
    this.descriptionField = this.dialog.getByRole("textbox", {
      name: "Description",
    });
    this.saveButton = this.dialog.getByRole("button", {
      name: "Save",
      exact: true,
    });
    this.cancelButton = this.dialog.getByRole("button", {
      name: "Cancel",
      exact: true,
    });
    this.closeButton = this.dialog.getByRole("button", {
      name: "Close",
      exact: true,
    });
    this.deleteButton = this.dialog.getByRole("button", {
      name: "Delete",
      exact: true,
    });
  }

  async isVisible() {
    return this.dialog.isVisible();
  }

  async save() {
    await this.saveButton.click();
  }

  async cancel() {
    await this.cancelButton.click();
  }

  async close() {
    await this.closeButton.click();
  }

  async delete() {
    await this.deleteButton.click();
  }

  async clickBackdrop() {
    await this.page.mouse.click(5, 5);
  }

  async pressEscape() {
    await this.page.keyboard.press("Escape");
  }
}
