import { expect, Locator, Page } from "@playwright/test";

export class WaitUtils {
  page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async waitForPageLoad() {
    await this.page.waitForLoadState("domcontentloaded");
  }

  async waitForUrlContains(urlPart: string) {
    await expect(this.page).toHaveURL(new RegExp(urlPart));
  }

  async waitUntilVisible(locator: Locator) {
    await expect(locator).toBeVisible();
  }

  async waitUntilHidden(locator: Locator) {
    await expect(locator).toBeHidden();
  }

  async waitUntilEnabled(locator: Locator) {
    await expect(locator).toBeEnabled();
  }

  async waitUntilChecked(locator: Locator) {
    await expect(locator).toBeChecked();
  }

  async waitForInputValue(locator: Locator, expectedValue: string) {
    await expect(locator).toHaveValue(expectedValue);
  }

  async waitForNonEmptyList(locator: Locator) {
    await expect(locator).not.toHaveCount(0);
  }
}
