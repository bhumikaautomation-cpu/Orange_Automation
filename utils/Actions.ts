import { Page, Locator } from '@playwright/test';
import userData from '../data/userData.json';
import { WaitUtils } from './waitUtils';

export type UploadFilePayload = {
  name: string;
  mimeType: string;
  buffer: Buffer;
};

export class Actions {
  page: Page;
  waitUtils: WaitUtils;

  constructor(page: Page) {
    this.page = page;
    this.waitUtils = new WaitUtils(page);
  }

  generateRandomText() {
    const letters = Math.random().toString(36).substring(2, 6);
    const numbers = Math.floor(10 + Math.random() * 90);
    return `${letters}${numbers}`;
  }

  async openUrl(url: string) {
    await this.page.goto(url);
    await this.waitUtils.waitForPageLoad();
  }

  async clickElement(locator: Locator) {
    await this.waitUtils.waitUntilEnabled(locator);
    await locator.click();
  }

  async enterText(locator: Locator, text: string) {
    await this.waitUtils.waitUntilVisible(locator);
    await locator.click();
    await locator.clear();
    await locator.fill(text);
  }

  async uploadFile(locator: Locator, file: UploadFilePayload) {
    await locator.setInputFiles(file);
  }

  getTestData() {
    return {
      ...userData,
      credentials: {
        username: process.env[userData.credentials.username] || '',
        password: process.env[userData.credentials.password] || '',
      },
    };
  }
}