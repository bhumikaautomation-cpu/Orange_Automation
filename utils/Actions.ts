import { Page, Locator } from '@playwright/test';
import userData from '../data/userData.json';

export class Actions {
  page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  generateRandomText() {
    const letters = Math.random().toString(36).substring(2, 6);
    const numbers = Math.floor(10 + Math.random() * 90);
    return `${letters}${numbers}`;
  }

  async openUrl(url: string) {
    await this.page.goto(url, { waitUntil: 'domcontentloaded' });
  }

  async clickElement(locator: Locator) {
    await locator.click();
  }

  async typeText(locator: Locator, text: string) {
    await locator.fill(text);
  }

  getTestData() {
    return userData;
  }
}