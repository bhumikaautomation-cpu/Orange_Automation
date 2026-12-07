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

  static sortTextList(items: string[], order: SortOrder) {
    const sorted = [...items].sort((first, second) =>
      first.trim().toUpperCase() > second.trim().toUpperCase() ? 1 : -1
    );
    return order === 'Ascending' ? sorted : sorted.reverse();
  }

  static isListSorted(items: string[], order: SortOrder) {
    const expected = this.sortTextList(items, order);
    return items.join(',') === expected.join(',');
  }

  static verifyListSorted(actualItems: string[], order: SortOrder) {
    const expected = this.sortTextList(actualItems, order);
    expect(actualItems).toEqual(expected);
  }
}