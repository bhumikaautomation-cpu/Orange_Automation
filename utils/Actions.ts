import { Page, Locator } from "@playwright/test";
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
  "label" | "input" | "dropdown" | "checkbox" | "error";
export type LocatorType =
  | FieldLocatorType
  | "button"
  | "link"
  | "menu"
  | "menuitem"
  | "option"
  | "text"
  | "placeholder"
  | "headerTitle"
  | "spinner"
  | "pageHeading"
  | "table"
  | "tableHeaders"
  | "tableRows"
  | "dialog"
  | "patternText";

export class Actions {
  page: Page;
  waitUtils: WaitUtils;

  constructor(page: Page) {
    this.page = page;
    this.waitUtils = new WaitUtils(page);
  }

  findLocator(type: LocatorType, name: string): Locator {
    const { selectors } = userData;
    const fieldGroup = this.page.locator(selectors.fieldGroup).filter({
      has: this.page
        .locator(selectors.fieldLabel)
        .getByText(name, { exact: true }),
    });

    const locators: Record<LocatorType, () => Locator> = {
      button: () => this.page.getByRole("button", { name, exact: true }),
      link: () => this.page.getByRole("link", { name, exact: true }),
      menu: () =>
        this.page
          .getByRole("navigation", { name: userData.menuBarName })
          .getByText(name, { exact: true }),
      menuitem: () => this.page.getByRole("menuitem", { name, exact: true }),
      option: () => this.page.getByRole("option", { name, exact: true }),
      text: () => this.page.getByText(name, { exact: true }),
      placeholder: () => this.page.getByPlaceholder(name, { exact: true }),
      headerTitle: () =>
        this.page.locator("header").getByRole("heading", { name, exact: true }),
      label: () =>
        this.page.locator(selectors.formLabel).getByText(name, { exact: true }),
      input: () => fieldGroup.locator(selectors.input),
      dropdown: () => fieldGroup.locator(selectors.dropdown),
      checkbox: () => fieldGroup.locator(selectors.checkbox),
      error: () => fieldGroup.locator(selectors.error),
      spinner: () => this.page.locator(selectors.spinner),
      pageHeading: () => this.page.locator(selectors.pageHeading),
      table: () => this.page.getByRole("table"),
      tableHeaders: () =>
        this.page.getByRole("table").getByRole("columnheader"),
      tableRows: () =>
        this.page
          .getByRole("table")
          .getByRole("row")
          .filter({ has: this.page.getByRole("cell") }),
      dialog: () => this.page.getByRole("dialog"),
      patternText: () => this.page.getByText(new RegExp(name)),
    };

    return locators[type]();
  }

  generateRandomText() {
    const letters = Math.random().toString(36).slice(2, 6);
    const digits = String(Date.now()).slice(-2);
    return `${letters}${digits}`;
  }

  createDynamicText(prefix: string) {
    return `${prefix}${this.generateRandomText()}`;
  }

  generateValue(prefix: PrefixName) {
    return this.createDynamicText(userData.prefixes[prefix]);
  }

  createTextWithLength(startText: string, length: number) {
    return startText
      .padEnd(length, userData.inputs.padCharacter)
      .slice(0, length);
  }

  async openUrl(url: string) {
    let response = await this.page
      .goto(url, { waitUntil: "commit" })
      .catch(() => null);
    if (
      !response ||
      response.status() >= userData.statusCodes.serverError ||
      this.waitUtils.hasUrlPart(userData.urls.browserError)
    ) {
      response = await this.page.goto(url, { waitUntil: "commit" });
    }
    await this.waitUtils.waitForDomContentLoaded();
    return response;
  }

  async openPath(path: string) {
    return await this.openUrl(`${this.getTestData().baseUrl}${path}`);
  }

  async verifyPageLoaded(locator: Locator) {
    await this.waitUtils.waitUntilVisible(locator);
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

  apiUrl(endpoint: string) {
    return `${new URL(this.page.url()).origin}${endpoint}`;
  }

  async apiGet<T = any>(endpoint: string): Promise<T> {
    const res = await this.page.request.get(this.apiUrl(endpoint));
    return await res.json();
  }

  async apiPost<T = any>(
    endpoint: string,
    data: Record<string, any>,
  ): Promise<T> {
    const res = await this.page.request.post(this.apiUrl(endpoint), { data });
    return await res.json();
  }

  async apiDelete(endpoint: string, ids: (number | undefined)[]) {
    const validIds = ids.filter((id): id is number => typeof id === "number");
    if (!validIds.length) return;
    await this.page.request.delete(this.apiUrl(endpoint), {
      data: { ids: validIds },
    });
  }

  async getResponseStatus(url: string) {
    const response = await this.page.request.get(url);
    return response.status();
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
