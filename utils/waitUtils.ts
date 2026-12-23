import { expect, Locator, Page } from "@playwright/test";

export class WaitUtils {
  page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async waitForDomContentLoaded() {
    await this.page.waitForLoadState("domcontentloaded");
  }

  async waitForPageLoad() {
    await this.page.waitForLoadState("load");
  }

  async waitForUrlContains(urlPart: string) {
    await expect(this.page).toHaveURL(new RegExp(urlPart));
  }

  hasUrlPart(urlPart: string) {
    return this.page.url().includes(urlPart);
  }

  async waitUntilVisible(locator: Locator) {
    await expect(locator).toBeVisible();
  }

  async waitUntilHidden(locator: Locator) {
    await expect(locator).toBeHidden();
  }

  async waitForSpinnerToHide(spinner: Locator) {
    await expect(spinner).toBeHidden();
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

  async waitForValue<T>(getValue: () => Promise<T>, expectedValue: T) {
    await expect.poll(getValue).toEqual(expectedValue);
  }

  async isVisibleNow(locator: Locator) {
    return await locator.isVisible();
  }

  async getMatchCount(locator: Locator) {
    return await locator.count();
  }
}
