import { expect, Locator } from "@playwright/test";

export class AssertUtils {
  static async verifyVisible(targetLocator: Locator) {
    await targetLocator.waitFor({ state: "visible" });
  }

  static async verifyHidden(targetLocator: Locator) {
    await expect(targetLocator).toBeHidden();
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

  static async verifyColumnSorted(
    readColumnValues: () => Promise<string[]>,
    isAscending: boolean,
  ) {
    await expect
      .poll(async () => {
        const currentValues = await readColumnValues();
        const normalizedValues = currentValues.map((cellText) =>
          cellText.trim().toLowerCase(),
        );
        const expectedValues = [...normalizedValues].sort((left, right) =>
          left.localeCompare(right),
        );
        if (!isAscending) {
          expectedValues.reverse();
        }
        return normalizedValues.join("\n") === expectedValues.join("\n");
      })
      .toBe(true);
  }

  static async verifyColumnContainsAll(
    readColumnValues: () => Promise<string[]>,
    expectedItems: string[],
  ) {
    await expect
      .poll(async () => {
        const currentValues = await readColumnValues();
        return expectedItems.every((expectedItem) =>
          currentValues.includes(expectedItem),
        );
      })
      .toBe(true);
  }
}