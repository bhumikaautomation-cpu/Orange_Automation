import { expect, Locator } from '@playwright/test';

export type SortOrder = 'Ascending' | 'Descending';

export class AssertUtils {
  static async verifyVisible(locator: Locator) {
    await expect(locator).toBeVisible();
  }

  static async verifyExactText(locator: Locator, text: string) {
    await expect(locator).toHaveText(text);
  }

  static async verifyContainsText(locator: Locator, text: string) {
    await expect(locator).toContainText(text);
  }

  static verifyListContains(items: string[], expectedItem: string) {
    expect(items).toContain(expectedItem);
  }

  static verifyBooleanEquals(actual: boolean, expected: boolean) {
    expect(actual).toBe(expected);
  }
}