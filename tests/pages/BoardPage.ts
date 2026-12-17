import type { Locator, Page } from "@playwright/test";
import { CreateBugDialog } from "./CreateBugDialog";
import { EditBugDialog } from "./EditBugDialog";

export class BoardPage {
  readonly newBugButton: Locator;
  readonly logoutButton: Locator;
  readonly searchField: Locator;
  readonly clearSearchButton: Locator;
  readonly noSearchResultsCell: Locator;
  readonly titleSortHeader: Locator;
  readonly openStateButton: Locator;
  readonly closedStateButton: Locator;

  constructor(private readonly page: Page) {
    this.newBugButton = page.getByRole("button", { name: "New Bug" });
    this.logoutButton = page.getByRole("button", { name: "Logout" });
    this.searchField = page.getByRole("search", {
      name: "Search bugs by title",
    });
    this.clearSearchButton = page.getByRole("button", {
      name: "Clear search",
    });
    this.noSearchResultsCell = page.getByRole("cell", {
      name: "No bugs matched.",
      exact: true,
    });
    this.titleSortHeader = page
      .getByRole("columnheader")
      .filter({ has: page.getByRole("button", { name: /^Title/ }) });
    this.openStateButton = page.getByRole("button", {
      name: "Open",
      exact: true,
    });
    this.closedStateButton = page.getByRole("button", {
      name: "Closed",
      exact: true,
    });
  }

  async goto() {
    await this.page.goto("/board");
  }

  async reload() {
    await this.page.reload();
  }

  async openCreateBugDialog() {
    await this.newBugButton.click();
    return new CreateBugDialog(this.page);
  }

  bugCell(title: string) {
    return this.page.getByRole("cell", { name: title, exact: true });
  }

  bugSeverityCell(title: string, severity: string) {
    return this.bugRow(title).getByRole("cell", {
      name: severity,
      exact: true,
    });
  }

  bugOwnerCell(title: string, owner: string) {
    return this.bugRow(title).getByRole("cell", { name: owner, exact: true });
  }

  bugRow(title: string) {
    return this.page.getByRole("button").filter({ hasText: title });
  }

  async openBug(title: string, bugId?: number) {
    await this.bugRow(title).click();
    return new EditBugDialog(this.page, bugId);
  }

  async showClosedBugs() {
    await this.closedStateButton.click();
  }

  async showOpenBugs() {
    await this.openStateButton.click();
  }

  async searchForBugs(query: string) {
    await this.searchField.fill(query);
  }

  async clearSearch() {
    await this.clearSearchButton.click();
  }

  async sortByTitleAscending() {
    await this.titleSortHeader.getByRole("button").click();
  }

  visibleTitleCells() {
    return this.page.locator(
      'table[aria-label="Bugs"] tbody tr[role="button"] td:nth-child(3)'
    );
  }
}
