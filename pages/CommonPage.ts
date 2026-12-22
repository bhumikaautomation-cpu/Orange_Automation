import { expect, Locator } from "@playwright/test";
import {
  Actions,
  ButtonName,
  ColumnName,
  FieldLocatorType,
  FieldName,
  FormName,
  PageName,
  SortOrderName,
} from "../utils/Actions";
import { AssertUtils } from "../utils/AssertUtils";
import { DashboardPage } from "./DashboardPage";

export class CommonPage extends Actions {
  private static cachedEmpNumber?: number;

  dashboard = new DashboardPage(this.page);
  loadingSpinner = this.page.locator(".oxd-loading-spinner");

  // Form locators
  pageHeading = this.page.locator("h6:not(header h6)");
  requiredHint = this.findLocator(
    "text",
    this.getTestData().messages.requiredHint,
  );

  buttonByName = (name: ButtonName) => {
    const label = this.getTestData().buttons[name];
    return this.page.getByRole("button", {
      name: new RegExp(`^\\W*${label}\\W*$`),
    });
  };
  anyCancelButton = this.buttonByName("cancelDelete").or(
    this.buttonByName("cancel"),
  );
  fieldByName = (type: FieldLocatorType, name: FieldName) =>
    this.findLocator(type, this.getTestData().fields[name]);

  menuByName = (name: string) =>
    this.page
      .getByRole("navigation", { name: "Topbar Menu" })
      .getByText(name, { exact: true });
  menuItemByName = (name: string) => this.findLocator("menuitem", name);
  optionByName = (name: string) => this.findLocator("option", name);
  autocompleteOptions = this.page.getByRole("option").filter({
    hasNotText: new RegExp(
      this.getTestData().messages.autocompleteSkip.join("|"),
    ),
  });

  // Table locators
  table = this.page.getByRole("table");
  tableHeaders = this.table.getByRole("columnheader");
  tableRows = this.table
    .getByRole("row")
    .filter({ has: this.page.getByRole("cell") });
  rowCells = (row: Locator) => row.getByRole("cell");
  rowByText = (text: string) =>
    this.tableRows.filter({
      has: this.page.getByRole("cell").getByText(text, { exact: true }),
    });
  rowCheckbox = (text: string) => this.rowByText(text).locator("label");
  rowCheckboxInput = (text: string) =>
    this.rowByText(text).getByRole("checkbox");
  deleteIcon = (text: string) =>
    this.rowByText(text).locator("button:first-child");
  editIcon = (text: string) =>
    this.rowByText(text).locator("button:last-child");
  noRecordsMessage = this.page
    .locator("span")
    .getByText(this.getTestData().messages.noRecords, { exact: true });
  columnHeader = (column: ColumnName) =>
    this.tableHeaders.filter({ hasText: this.getTestData().columns[column] });
  sortIcon = (column: ColumnName) =>
    this.columnHeader(column).locator(".oxd-table-header-sort-icon");
  sortOption = (column: ColumnName, order: SortOrderName) =>
    this.columnHeader(column)
      .locator("li")
      .getByText(this.getTestData().sortOrders[order], { exact: true });

  // Delete Confirmation Modal locators
  confirmDialog = this.page.getByRole("dialog");
  confirmDialogHeading = this.findLocator(
    "text",
    this.getTestData().dialog.heading,
  );
  confirmDialogBody = this.findLocator("text", this.getTestData().dialog.body);
  confirmDialogCloseButton = this.confirmDialog.getByRole("button", {
    name: this.getTestData().buttons.closeDialog,
    exact: true,
  });
  confirmDialogCancelButton = this.buttonByName("cancelDelete");
  confirmDialogDeleteButton = this.buttonByName("confirmDelete");

  // API helpers for fast fixture setup and teardown
  async apiPost<T = any>(
    endpoint: string,
    data: Record<string, any>,
  ): Promise<T> {
    const origin = new URL(this.page.url()).origin;
    const res = await this.page.request.post(`${origin}${endpoint}`, { data });
    return await res.json();
  }

  async apiDelete(endpoint: string, ids: (number | undefined)[]) {
    const validIds = ids.filter((id): id is number => typeof id === "number");
    if (!validIds.length) return;
    const origin = new URL(this.page.url()).origin;
    await this.page.request.delete(`${origin}${endpoint}`, {
      data: { ids: validIds },
    });
  }

  async createUserRecordViaApi(username = this.generateValue("username")) {
    const { userDetails } = this.getTestData();
    const password = this.generateValue("password");
    const origin = new URL(this.page.url()).origin;

    if (!CommonPage.cachedEmpNumber) {
      const empRes = await this.page.request.get(
        `${origin}/web/index.php/api/v2/pim/employees?limit=1`,
      );
      const empJson = await empRes.json();
      CommonPage.cachedEmpNumber = empJson.data[0].empNumber;
    }

    const userRoleId = userDetails.created.role === "Admin" ? 1 : 2;
    const status = userDetails.created.status === "Enabled";

    const res = await this.apiPost<{ data?: { id: number } }>(
      "/web/index.php/api/v2/admin/users",
      {
        username,
        password,
        status,
        userRoleId,
        empNumber: CommonPage.cachedEmpNumber,
      },
    );
    return { username, id: res.data?.id };
  }

  async createCategoryRecordViaApi(name = this.generateValue("jobCategory")) {
    const res = await this.apiPost<{ data?: { id: number } }>(
      "/web/index.php/api/v2/admin/job-categories",
      { name },
    );
    return { name, id: res.data?.id };
  }

  // Navigation
  async openPageByUrl(name: PageName) {
    const { path } = this.getTestData().pages[name];
    await this.resetPageState();
    if (!this.page.url().includes(path)) {
      this.startErrorCapture();
      try {
        await this.openPath(path);
        await this.waitUtils.waitUntilVisible(this.table);
      } finally {
        this.stopErrorCapture();
      }
      AssertUtils.verifyListEmpty(this.pageErrors);
    }
  }

  async openPageViaMenu(name: PageName) {
    const { path, menu, menuItem } = this.getTestData().pages[name];
    await this.resetPageState();
    await this.dashboard.openAdminModule();
    await this.waitForTableReady();
    await this.clickElement(this.menuByName(menu));
    await this.clickElement(this.menuItemByName(menuItem));
    await this.waitUtils.waitForUrlContains(path);
    await this.waitForTableReady();
  }

  async resetPageState() {
    if (await this.anyCancelButton.isVisible()) {
      await this.clickElement(this.anyCancelButton);
      await this.waitUtils.waitUntilHidden(this.confirmDialog);
      await this.waitForTableReady();
    }
  }

  // Waits and table data
  async waitForLoader() {
    await this.waitUtils.waitUntilHidden(this.loadingSpinner);
  }

  async waitForTableReady() {
    await this.waitForLoader();
    await this.waitUtils.waitUntilVisible(this.table);
  }

  async getTableRowCount() {
    await this.waitForTableReady();
    return await this.tableRows.count();
  }

  async getColumnValues(column: ColumnName) {
    await this.waitForTableReady();
    const label = this.getTestData().columns[column];
    const headers = await this.tableHeaders.allInnerTexts();
    const columnIndex = headers.findIndex((text) =>
      text.trim().startsWith(label),
    );
    if (columnIndex === -1) {
      throw new Error(`Column "${label}" not found in table headers`);
    }

    return await this.tableRows.evaluateAll(
      (rows, idx) =>
        rows.map((row) => {
          const cells = row.querySelectorAll('[role="cell"]');
          return cells[idx]?.textContent?.trim() ?? "";
        }),
      columnIndex,
    );
  }

  // Form actions
  async enterField(name: FieldName, value: string) {
    await this.enterText(this.fieldByName("input", name), value);
  }

  async selectDropdown(name: FieldName, option: string) {
    await this.clickElement(this.fieldByName("dropdown", name));
    await this.clickElement(this.optionByName(option));
  }

  async toggleField(name: FieldName) {
    await this.clickElement(this.fieldByName("checkbox", name));
  }

  async selectAutocomplete(name: FieldName, searchText: string) {
    await this.enterField(name, searchText);
    await this.waitUtils.waitForNonEmptyList(this.autocompleteOptions);

    const optionTexts = await this.autocompleteOptions.allTextContents();
    let selectedOption = optionTexts[0].trim();

    for (const text of optionTexts) {
      if (optionTexts.indexOf(text) === optionTexts.lastIndexOf(text)) {
        selectedOption = text.trim();
        break;
      }
    }

    await this.clickElement(this.optionByName(selectedOption));
    await this.waitUtils.waitForInputValue(
      this.fieldByName("input", name),
      selectedOption,
    );
  }

  // Button actions
  async clickAddButton() {
    await this.clickElement(this.buttonByName("add"));
    await this.waitForLoader();
  }

  async clickSearchButton() {
    await this.clickElement(this.buttonByName("search"));
    await this.waitForTableReady();
  }

  async clickResetButton() {
    await this.clickElement(this.buttonByName("reset"));
    await this.waitForTableReady();
  }

  async clickSaveButton() {
    await this.clickElement(this.buttonByName("save"));
  }

  async saveAndReturnToList() {
    await this.clickSaveButton();
    await this.waitForTableReady();
  }

  async clickCancelButton() {
    await this.clickElement(this.buttonByName("cancel"));
    await this.waitForTableReady();
  }

  async clickDeleteSelected() {
    await this.clickElement(this.buttonByName("deleteSelected"));
  }

  // Row actions
  async selectRowCheckbox(text: string) {
    await this.clickElement(this.rowCheckbox(text));
    await this.waitUtils.waitUntilChecked(this.rowCheckboxInput(text));
  }

  async openEditRecord(text: string, fieldName: FieldName) {
    await this.clickElement(this.editIcon(text));
    await this.waitForLoader();
    await this.waitUtils.waitForInputValue(
      this.fieldByName("input", fieldName),
      text,
    );
  }

  async clickDeleteIcon(text: string) {
    await this.clickElement(this.deleteIcon(text));
  }

  async deleteRecordIfExists(text: string) {
    await this.waitUtils.waitUntilVisible(
      this.rowByText(text).or(this.noRecordsMessage),
    );
    if ((await this.rowByText(text).count()) > 0) {
      await this.clickDeleteIcon(text);
      await this.clickConfirmDelete();
    }
  }

  async deleteMultipleRecords(texts: string[]) {
    for (const text of texts) {
      await this.selectRowCheckbox(text);
    }
    await this.clickDeleteSelected();
    await this.clickConfirmDelete();
  }

  async clickConfirmDelete() {
    await this.clickElement(this.confirmDialogDeleteButton);
    await this.waitForTableReady();
  }

  async clickCancelDelete() {
    await this.clickElement(this.confirmDialogCancelButton);
    await this.waitUtils.waitUntilHidden(this.confirmDialog);
  }

  async closeDeleteModalWithX() {
    await this.clickElement(this.confirmDialogCloseButton);
    await this.waitUtils.waitUntilHidden(this.confirmDialog);
  }

  async sortColumn(column: ColumnName, order: SortOrderName) {
    await this.clickElement(this.sortIcon(column));
    await this.clickElement(this.sortOption(column, order));
    await this.waitForLoader();
  }

  // Verifications
  async verifyPageHeading(expectedTitle: string) {
    await AssertUtils.verifyExactText(this.pageHeading, expectedTitle);
  }

  async verifyFormUI(formName: FormName) {
    const { heading, fields } = this.getTestData().forms[formName];
    await this.verifyPageHeading(heading);
    for (const name of fields as FieldName[]) {
      await AssertUtils.verifyVisible(this.fieldByName("label", name));
    }
    await AssertUtils.verifyVisible(this.requiredHint);
    await AssertUtils.verifyVisible(this.buttonByName("cancel"));
    await AssertUtils.verifyVisible(this.buttonByName("save"));
    await AssertUtils.verifyEnabled(this.buttonByName("save"));
  }

  async verifyDeleteModalUI() {
    await AssertUtils.verifyVisible(this.confirmDialog);
    await AssertUtils.verifyVisible(this.confirmDialogHeading);
    await AssertUtils.verifyVisible(this.confirmDialogBody);
    await AssertUtils.verifyVisible(this.confirmDialogCancelButton);
    await AssertUtils.verifyVisible(this.confirmDialogDeleteButton);
    await AssertUtils.verifyVisible(this.confirmDialogCloseButton);
  }

  async verifyFieldValidationError(name: FieldName, expectedMessage: string) {
    await AssertUtils.verifyContainsText(
      this.fieldByName("error", name),
      expectedMessage,
    );
  }

  async verifyFieldError(
    name: FieldName,
    value: string,
    expectedMessage: string,
  ) {
    await this.enterField(name, value);
    await this.clickSaveButton();
    await this.verifyFieldValidationError(name, expectedMessage);
  }

  async verifyNoRecordsFound() {
    await AssertUtils.verifyVisible(this.noRecordsMessage);
  }

  async verifyTableRowCount(expectedCount: number) {
    await AssertUtils.verifyCount(this.tableRows, expectedCount);
  }

  async verifyTableUnchanged(
    column: ColumnName,
    expectedCount: number,
    expectedValues: string[],
  ) {
    await this.verifyTableRowCount(expectedCount);
    await expect
      .poll(() => this.getColumnValues(column))
      .toEqual(expectedValues);
  }

  async verifyColumnSorting(
    column: ColumnName,
    firstValue: string,
    secondValue: string,
  ) {
    const defaultList = await this.getColumnValues(column);
    AssertUtils.verifyListContains(defaultList, firstValue);
    AssertUtils.verifyListContains(defaultList, secondValue);

    const isAscending =
      defaultList.indexOf(firstValue) < defaultList.indexOf(secondValue);
    await this.sortColumn(column, isAscending ? "descending" : "ascending");

    await expect
      .poll(async () => {
        const sortedList = await this.getColumnValues(column);
        return sortedList.indexOf(firstValue) < sortedList.indexOf(secondValue);
      })
      .toBe(!isAscending);
  }

  async verifyBrokenLink(path: string) {
    const { baseUrl, statusCodes } = this.getTestData();
    const url = `${baseUrl}${path}`;

    const response = await this.page.request.get(url);
    AssertUtils.verifyBooleanEquals(
      response.status() === statusCodes.notFound,
      true,
    );

    await this.page.goto(url, { waitUntil: "commit" }).catch(() => undefined);
    await this.waitUtils.waitUntilHidden(this.table);
  }
}
