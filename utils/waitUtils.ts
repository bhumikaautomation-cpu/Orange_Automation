import { expect, Locator } from '@playwright/test';

export class WaitUtils {
  static async waitUntilHidden(locator: Locator) {
    await expect(locator.first()).toBeHidden();
  }
}