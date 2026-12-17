import type { Locator, Page } from "@playwright/test";

export class PlaywrightDocsHomePage {
  readonly getStartedLink: Locator;
  readonly installationHeading: Locator;

  constructor(private readonly page: Page) {
    this.getStartedLink = page.getByRole("link", { name: "Get started" });
    this.installationHeading = page.getByRole("heading", {
      name: "Installation",
    });
  }

  async goto() {
    await this.page.goto("https://playwright.dev/");
  }

  async openGettingStarted() {
    await this.getStartedLink.click();
  }
}
