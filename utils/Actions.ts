import { Page, Locator } from '@playwright/test';
import userData from '../data/userData.json';

export class PlaywrightActions {
    page: Page;

    constructor(page: Page) {
        this.page = page;
    }

    static generateRandomString(): string {
        const letters = Array.from({ length: 4 }, () =>
            String.fromCharCode(97 + Math.floor(Math.random() * 26))
        ).join('');
        const digits = String(Math.floor(10 + Math.random() * 90));
        return `${letters}${digits}`;
    }

    async runWhen(condition: boolean, action: () => Promise<void>): Promise<void> {
        const handlers: Record<string, () => Promise<void>> = {
            true: action,
            false: async () => {},
        };
        await handlers[String(condition)]();
    }

    async openWebsite(url: string): Promise<void> {
        await this.page.goto(url, {
            waitUntil: 'domcontentloaded',
            timeout: 60000,
        });
    }

    findLocator(locatorValue: string | Locator): Locator {
        return typeof locatorValue === 'string'
            ? this.page.locator(locatorValue)
            : locatorValue;
    }

    async clickOnElement(locatorValue: string | Locator): Promise<void> {
        await this.findLocator(locatorValue).click();
    }

    async enterText(locatorValue: string | Locator, text: string): Promise<void> {
        const textbox = this.findLocator(locatorValue);
        await textbox.click();
        await textbox.clear();
        await textbox.fill(text);
    }

    async mouseHover(locatorValue: string | Locator): Promise<void> {
        await this.findLocator(locatorValue).hover();
    }

    async selectValueFromDropdown(locatorValue: string | Locator, optionValue: string): Promise<void> {
        await this.findLocator(locatorValue).selectOption({ label: optionValue });
    }

    async fileUpload(locatorValue: string | Locator, filePath: string): Promise<void> {
        await this.findLocator(locatorValue).setInputFiles(filePath);
    }

    async scrollIntoViewIfNeeded(locatorValue: string | Locator): Promise<void> {
        await this.findLocator(locatorValue).scrollIntoViewIfNeeded();
    }

    async getVisibleText(locatorValue: string | Locator): Promise<string> {
        return await this.findLocator(locatorValue).innerText();
    }

    async getAttributeValue(locatorValue: string | Locator, attributeName: string): Promise<string | null> {
        return await this.findLocator(locatorValue).getAttribute(attributeName);
    }

    getUserData() {
        return userData;
    }
}