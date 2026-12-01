import { Page, Locator } from '@playwright/test';
import userData from '../data/userData.json';

export class PlaywrightActions {
    page: Page;
    private static _generatedPassword: string = '';

    constructor(page: Page) {
        this.page = page;
    }

    // Single source of truth for random 5-letter string generation
    static generateRandomString(): string {
        return Array.from({ length: 5 }, () =>
            String.fromCharCode(65 + Math.floor(Math.random() * 26))
        ).join('');
    }

    static get randomString(): string {
        return PlaywrightActions.generateRandomString();
    }

    get randomString(): string {
        return PlaywrightActions.generateRandomString();
    }

    // Single centralized dynamic password generator & storage
    static get dynamicPassword(): string {
        PlaywrightActions._generatedPassword = `Test@${PlaywrightActions.randomString.toLowerCase()}12`;
        return PlaywrightActions._generatedPassword;
    }

    static get storedPassword(): string {
        return PlaywrightActions._generatedPassword;
    }

    get dynamicPassword(): string {
        return PlaywrightActions.dynamicPassword;
    }

    get storedPassword(): string {
        return PlaywrightActions.storedPassword;
    }

    // open website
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
        const locator = this.findLocator(locatorValue);
        await locator.click();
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

    // Pick a random item from any array
    pickRandom<T>(items: T[]): T {
        return items[Math.floor(Math.random() * items.length)]!;
    }

    randomStringGenerator(text: string): string {
        return `${text}_${this.randomString.toLowerCase()}`;
    }

    getUserData() {
        return userData;
    }
}