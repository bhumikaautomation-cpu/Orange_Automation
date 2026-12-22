import { Page, Locator, Request, Response } from "@playwright/test";
import userData from "../data/userData.json";
import { WaitUtils } from "./waitUtils";

export type ButtonName = keyof typeof userData.buttons;
export type FieldName = keyof typeof userData.fields;
export type ColumnName = keyof typeof userData.columns;
export type FormName = keyof typeof userData.forms;
export type PageName = keyof typeof userData.pages;
export type PrefixName = keyof typeof userData.prefixes;
export type SortOrderName = keyof typeof userData.sortOrders;
export type FieldLocatorType =
  | "label"
  | "input"
  | "dropdown"
  | "checkbox"
  | "error";
export type LocatorType =
  | FieldLocatorType
  | "button"
  | "link"
  | "menu"
  | "menuitem"
  | "option"
  | "text"
  | "placeholder"
  | "headerTitle";

export class Actions {
  page: Page;
  waitUtils: WaitUtils;
  pageErrors: string[] = [];
  siteOrigin = "";

  captureFailedResponse = (response: Response) => {
    if (
      response.url().startsWith(this.siteOrigin) &&
      response.status() >= 400 &&
      !response.url().includes("/pim/viewPhoto/")
    ) {
      this.pageErrors.push(`HTTP ${response.status()}: ${response.url()}`);
    }
  };

  captureFailedRequest = (request: Request) => {
    const reason = request.failure()?.errorText || "";
    if (
      request.url().startsWith(this.siteOrigin) &&
      !reason.includes("ABORTED")
    ) {
      this.pageErrors.push(`Request failed (${reason}): ${request.url()}`);
    }
  };

  constructor(page: Page) {
    this.page = page;
    this.waitUtils = new WaitUtils(page);
  }

  findLocator(type: LocatorType, name: string): Locator {
    const fieldGroup = this.page.locator("form .oxd-input-group").filter({
      has: this.page.locator("label").getByText(name, { exact: true }),
    });

    const locators: Record<LocatorType, Locator> = {
      button: this.page.getByRole("button", { name, exact: true }),
      link: this.page.getByRole("link", { name, exact: true }),
      menu: this.page.locator("header").getByText(name, { exact: true }),
      menuitem: this.page.getByRole("menuitem", { name, exact: true }),
      option: this.page.getByRole("option", { name, exact: true }),
      text: this.page.getByText(name, { exact: true }),
      placeholder: this.page.getByPlaceholder(name, { exact: true }),
      headerTitle: this.page
        .locator("header")
        .getByRole("heading", { name, exact: true }),
      label: this.page.locator("form label").getByText(name, { exact: true }),
      input: fieldGroup.locator("input"),
      dropdown: fieldGroup.locator('[tabindex="0"]'),
      checkbox: fieldGroup.locator('label:has(input[type="checkbox"])'),
      error: fieldGroup.locator("span"),
    };
    return locators[type];
  }

  generateRandomText() {
    const letters = Math.random().toString(36).substring(2, 6);
    const numbers = Math.floor(10 + Math.random() * 90);
    return `${letters}${numbers}`;
  }

  createDynamicText(prefix: string) {
    return `${prefix}${this.generateRandomText()}`;
  }

  generateValue(prefix: PrefixName) {
    return this.createDynamicText(userData.prefixes[prefix]);
  }

  createTextWithLength(startText: string, length: number) {
    return startText.padEnd(length, "a");
  }

  getCommonPrefix(values: string[]) {
    let prefix = values[0];
    for (const value of values) {
      while (!value.startsWith(prefix)) {
        prefix = prefix.slice(0, -1);
      }
    }
    return prefix;
  }

  async openUrl(url: string) {
    let response = await this.page
      .goto(url, { waitUntil: "commit" })
      .catch(() => null);
    if (!response || response.status() >= 500) {
      response = await this.page.goto(url, { waitUntil: "commit" });
    }
    await this.waitUtils.waitForPageLoad();
    return response;
  }

  async openPath(path: string) {
    return await this.openUrl(`${this.getTestData().baseUrl}${path}`);
  }

  startErrorCapture() {
    this.pageErrors = [];
    this.siteOrigin = new URL(this.getTestData().baseUrl).origin;
    this.page.on("response", this.captureFailedResponse);
    this.page.on("requestfailed", this.captureFailedRequest);
  }

  stopErrorCapture() {
    this.page.off("response", this.captureFailedResponse);
    this.page.off("requestfailed", this.captureFailedRequest);
  }

  async clickElement(locator: Locator) {
    await this.waitUtils.waitUntilEnabled(locator);
    await locator.click();
  }

  async enterText(locator: Locator, text: string) {
    await this.waitUtils.waitUntilVisible(locator);
    await locator.clear();
    await locator.click();
    await locator.fill(text);
  }

  getTestData() {
    const loginUrl = process.env[userData.loginUrl] || "";
    return {
      ...userData,
      requiredFields: userData.requiredFields as FieldName[],
      loginUrl,
      baseUrl: loginUrl.replace(userData.urls.login, ""),
      credentials: {
        username: process.env[userData.credentials.username] || "",
        password: process.env[userData.credentials.password] || "",
      },
    };
  }
}