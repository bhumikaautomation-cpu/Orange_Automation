import { expect, Locator } from "@playwright/test";

export class AssertUtils {
  static async verifyVisible(targetLocator: Locator) {
    await expect(targetLocator).toBeVisible();
  }

  static async verifyEnabled(targetLocator: Locator) {
    await expect(targetLocator).toBeEnabled();
  }

  static async verifyExactText(targetLocator: Locator, expectedText: string) {
    await expect(targetLocator).toHaveText(expectedText);
  }

  static async verifyContainsText(
    targetLocator: Locator,
    expectedText: string,
  ) {
    await expect(targetLocator).toContainText(expectedText);
  }

  static async verifyCount(targetLocator: Locator, expectedCount: number) {
    await expect(targetLocator).toHaveCount(expectedCount);
  }

  static verifyListContains(items: string[], expectedItem: string) {
    expect(items).toContain(expectedItem);
  }

  static verifyBooleanEquals(actualValue: boolean, expectedValue: boolean) {
    expect(actualValue).toBe(expectedValue);
  }
}
