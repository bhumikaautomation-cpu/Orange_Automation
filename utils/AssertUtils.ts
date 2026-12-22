import { expect, Locator } from "@playwright/test";

export class AssertUtils {
  static async verifyVisible(locator: Locator) {
    await expect(locator).toBeVisible();
  }

  static async verifyEnabled(locator: Locator) {
    await expect(locator).toBeEnabled();
  }

  static async verifyExactText(locator: Locator, text: string) {
    await expect(locator).toHaveText(text);
  }

  static async verifyContainsText(locator: Locator, text: string) {
    await expect(locator).toContainText(text);
  }

  static async verifyCount(locator: Locator, expectedCount: number) {
    await expect(locator).toHaveCount(expectedCount);
  }

  static verifyListContains(items: string[], expectedItem: string) {
    expect(items).toContain(expectedItem);
  }

  static verifyBooleanEquals(actual: boolean, expected: boolean) {
    expect(actual).toBe(expected);
  }

  static verifyListEmpty(items: string[]) {
    expect(items).toEqual([]);
  }
}
