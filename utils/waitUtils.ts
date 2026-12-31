import { expect, Locator, Page } from "@playwright/test";
import userData from "../data/userData.json";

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

  async navigateToUrl(targetUrl: string) {
    let pageResponse = null;
    try {
      pageResponse = await this.page.goto(targetUrl, {
        waitUntil: "domcontentloaded",
      });
    } catch {
      pageResponse = await this.page.goto(targetUrl, {
        waitUntil: "domcontentloaded",
      });
    }
    await this.waitForDomContentLoaded();
    await this.waitForPageLoad();
    return pageResponse;
  }

  async waitForUrlContains(urlPart: string) {
    await this.page.waitForURL(new RegExp(urlPart), { waitUntil: "commit" });
  }

  async hasUrlPart(urlPart: string): Promise<boolean> {
    return this.page.url().includes(urlPart);
  }

  async waitUntilVisible(targetLocator: Locator) {
    await targetLocator.waitFor({ state: "visible" });
  }

  async waitUntilHidden(targetLocator: Locator) {
    try {
      const matchingElements = await targetLocator.elementHandles();
      await Promise.all(
        matchingElements.map((element) =>
          element.waitForElementState("hidden"),
        ),
      );
    } catch {
      await this.waitForDomContentLoaded();
    }
  }

  async waitUntilEnabled(targetLocator: Locator) {
    await expect(targetLocator).toBeEnabled();
  }

  async waitUntilChecked(targetLocator: Locator) {
    await expect(targetLocator).toBeChecked();
  }

  async waitForApiResponse(urlPart: string) {
    await this.page.waitForResponse((response) =>
      response.url().includes(urlPart),
    );
  }

 async waitForInputValue(targetLocator: Locator, expectedValue: string) {
    const escapedPattern = expectedValue
      .trim()
      .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
      .replace(/\s+/g, "\\s+");
    await expect(targetLocator).toHaveValue(new RegExp(`^${escapedPattern}$`));
  }

  async waitForNonEmptyList(targetLocator: Locator) {
    await expect(targetLocator).not.toHaveCount(0);
  }

  async waitForValue<ValueType>(
    readCurrentValue: () => Promise<ValueType>,
    expectedValue: ValueType,
  ) {
    await expect.poll(readCurrentValue).toEqual(expectedValue);
  }

  async isVisibleNow(targetLocator: Locator) {
    return await targetLocator.isVisible();
  }

  async getMatchCount(targetLocator: Locator) {
    return await targetLocator.count();
  }

  async waitForText(targetLocator: Locator, expectedText: string) {
    await expect(targetLocator).toHaveText(expectedText);
  }
}