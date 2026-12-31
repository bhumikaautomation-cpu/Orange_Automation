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
  | "exactOption"
  | "allOptions"
  | "text"
  | "placeholder"
  | "headerTitle"
  | "spinner"
  | "pageHeading"
  | "table"
  | "tableHeaders"
  | "tableRows"
  | "headerCheckbox"
  | "dialog"
  | "patternText";

export class Actions {
  page: Page;
  waitUtils: WaitUtils;

  constructor(page: Page) {
    this.page = page;
    this.waitUtils = new WaitUtils(page);
  }

  async findLocator(
    locatorType: LocatorType,
    elementName: string,
  ): Promise<Locator> {
    const selectors = userData.selectors;
    const fieldGroup = this.page.locator(selectors.fieldGroup).filter({
      has: this.page
        .locator(selectors.fieldLabel)
        .getByText(elementName, { exact: true }),
    });

    const locators: Record<LocatorType, () => Locator> = {
      button: () =>
        this.page.getByRole("button", { name: elementName, exact: true }),
      link: () =>
        this.page.getByRole("link", { name: elementName, exact: true }),
      menu: () =>
        this.page
          .getByRole("navigation", { name: userData.menuBarName })
          .getByText(elementName, { exact: true }),
      menuitem: () =>
        this.page.getByRole("menuitem", { name: elementName, exact: true }),
      exactOption: () =>
        this.page.getByRole("option", { name: elementName, exact: true }),
      allOptions: () => this.page.getByRole("option"),

      text: () => this.page.getByText(elementName, { exact: true }),
      placeholder: () =>
        this.page.getByPlaceholder(elementName, { exact: true }),
      headerTitle: () =>
        this.page
          .locator("header")
          .getByRole("heading", { name: elementName, exact: true }),
      label: () =>
        this.page
          .locator(selectors.formLabel)
          .getByText(elementName, { exact: true }),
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
      patternText: () => this.page.getByText(new RegExp(elementName)),
      headerCheckbox: () => this.page.locator(selectors.headerCheckbox),
    };
    return locators[locatorType]();
  }

  async generateRandomText(
    prefixKey?: keyof typeof userData.prefixes,
  ): Promise<string> {
    const randomLetters = Math.random().toString(36).slice(2, 6);
    const timestampDigits = String(Date.now()).slice(-2);
    const randomText = `${randomLetters}${timestampDigits}`;
    if (!prefixKey) {
      return randomText;
    }
    const prefixText = userData.prefixes[prefixKey];
    return `${prefixText}${randomText}`;
  }

  async createTextWithLength(
    startText: string,
    targetLength: number,
  ): Promise<string> {
    return startText
      .padEnd(targetLength, userData.inputs.padCharacter)
      .slice(0, targetLength);
  }

  async openUrl(targetUrl: string) {
    let pageResponse = await this.waitUtils.navigateToUrl(targetUrl);
    const shouldRetryNavigation =
      !pageResponse ||
      pageResponse.status() >= userData.statusCodes.serverError ||
      (await this.waitUtils.hasUrlPart(userData.urls.browserError));

    if (shouldRetryNavigation) {
      pageResponse = await this.waitUtils.navigateToUrl(targetUrl);
    }
    return pageResponse;
  }

  async openPath(relativePath: string) {
    const fullPageUrl = `${this.getTestData().baseUrl}${relativePath}`;
    return await this.openUrl(fullPageUrl);
  }

  async verifyPageLoaded(targetLocator: Locator) {
    await this.waitUtils.waitUntilVisible(targetLocator);
  }

  async clickElement(targetLocator: Locator) {
    await this.waitUtils.waitUntilEnabled(targetLocator);
    await targetLocator.click();
  }

  async enterText(targetLocator: Locator, textToEnter: string) {
    await targetLocator.clear();
    await targetLocator.click();
    await targetLocator.fill(textToEnter);
    await targetLocator.blur();
  }

  async typeAutocompleteText(targetLocator: Locator, textToEnter: string) {
    await targetLocator.clear();
    await targetLocator.click();
    await targetLocator.pressSequentially(textToEnter);
  }

  apiUrl(apiEndpoint: string) {
    const currentOrigin = new URL(this.page.url()).origin;
    return `${currentOrigin}${apiEndpoint}`;
  }

  async apiGet(apiEndpoint: string) {
    const fullApiUrl = this.apiUrl(apiEndpoint);
    let apiResponse;
    try {
      apiResponse = await this.page.request.get(fullApiUrl);
    } catch {
      apiResponse = await this.page.request.get(fullApiUrl);
    }
    return await apiResponse.json();
  }

  async apiPost(apiEndpoint: string, requestBody: Record<string, unknown>) {
    const fullApiUrl = this.apiUrl(apiEndpoint);
    let apiResponse;
    try {
      apiResponse = await this.page.request.post(fullApiUrl, {
        data: requestBody,
      });
    } catch {
      apiResponse = await this.page.request.post(fullApiUrl, {
        data: requestBody,
      });
    }
    const responseBody = await apiResponse.json();
    if (!apiResponse.ok()) {
      throw new Error(
        `POST ${apiEndpoint} failed (${apiResponse.status()}): ${JSON.stringify(responseBody)}`,
      );
    }
    return responseBody;
  }

  async apiDelete(apiEndpoint: string, recordIds: (number | undefined)[]) {
    const validRecordIds = recordIds.filter(
      (recordId): recordId is number => typeof recordId === "number",
    );
    if (!validRecordIds.length) {
      return;
    }
    const fullApiUrl = this.apiUrl(apiEndpoint);
    await this.page.request.delete(fullApiUrl, {
      data: { ids: validRecordIds },
    });
  }

  async getResponseStatus(targetUrl: string) {
    const httpResponse = await this.page.request.get(targetUrl);
    return httpResponse.status();
  }

  getTestData() {
    const activeEnv = process.env.TEST_ENV || userData.environment;
    const loginUrl = process.env[userData.loginUrl] || "";
    const baseUrl = loginUrl.replace(userData.urls.login, "");
    const loginUsername = process.env[userData.credentials.username] || "";
    const loginPassword = process.env[userData.credentials.password] || "";

    return {
      ...userData,
      activeEnv,
      requiredFields: userData.requiredFields as FieldName[],
      loginUrl: loginUrl,
      baseUrl: baseUrl,
      credentials: {
        username: loginUsername,
        password: loginPassword,
      },
    };
  }
}
