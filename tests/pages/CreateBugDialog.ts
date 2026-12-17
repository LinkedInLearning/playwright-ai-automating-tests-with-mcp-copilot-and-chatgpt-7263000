import type { Locator, Page } from "@playwright/test";

export class CreateBugDialog {
  readonly dialog: Locator;
  readonly titleField: Locator;
  readonly severitySelect: Locator;
  readonly severityOptions: Locator;
  readonly ownerField: Locator;
  readonly descriptionField: Locator;
  readonly saveButton: Locator;
  readonly cancelButton: Locator;
  readonly closeButton: Locator;

  constructor(page: Page) {
    this.dialog = page.getByRole("dialog", { name: "Create bug" });
    this.titleField = this.dialog.getByRole("textbox", { name: "Title" });
    this.severitySelect = this.dialog.getByRole("combobox", {
      name: "Severity",
    });
    this.severityOptions = this.severitySelect.getByRole("option");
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
  }

  async isVisible() {
    return this.dialog.isVisible();
  }

  async fillTitle(title: string) {
    await this.titleField.fill(title);
  }

  async selectSeverity(severity: string) {
    await this.severitySelect.selectOption(severity);
  }

  async fillOwner(owner: string) {
    await this.ownerField.fill(owner);
  }

  async fillDescription(description: string) {
    await this.descriptionField.fill(description);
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
}
