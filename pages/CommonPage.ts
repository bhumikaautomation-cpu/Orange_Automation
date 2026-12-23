import {
  Actions,
  ButtonName,
  ColumnName,
  FieldLocatorType,
  FieldName,
  FormName,
  PageName,
  PrefixName,
  SortOrderName,
} from "../utils/Actions";
import { AssertUtils } from "../utils/AssertUtils";
import { DashboardPage } from "./DashboardPage";

export class CommonPage extends Actions {
  private static cachedEmpNumber?: number;

  dashboard = new DashboardPage(this.page);
  loadingSpinner = this.findLocator("spinner", "");
  pageHeading = this.findLocator("pageHeading", "");
  requiredHint = this.findLocator(
    "text",
    this.getTestData().messages.requiredHint,
  );
  buttonByName = (name: ButtonName) =>
    this.findLocator(
      "patternText",
      `^\\W*${this.getTestData().buttons[name]}\\W*$`,
    );
  anyCancelButton = this.buttonByName("cancelDelete").or(
    this.buttonByName("cancel"),
  );
  fieldByName = (type: FieldLocatorType, name: FieldName) =>
    this.findLocator(type, this.getTestData().fields[name]);
  menuByName = (name: string) => this.findLocator("menu", name);
  menuItemByName = (name: string) => this.findLocator("menuitem", name);
  optionByName = (name: string) => this.findLocator("option", name);
  autocompleteOptions = this.findLocator("option", "").filter({
    hasNotText: new RegExp(
      this.getTestData().messages.autocompleteSkip.join("|"),
    ),
  });
  table = this.findLocator("table", "");
  tableHeaders = this.findLocator("tableHeaders", "");
  tableRows = this.findLocator("tableRows", "");
  rowByText = (text: string) =>
    this.tableRows.filter({
      has: this.page
        .locator(this.getTestData().selectors.tableCell)
        .getByText(text, { exact: true }),
    });
  rowCheckbox = (text: string) =>
    this.rowByText(text).locator(this.getTestData().selectors.fieldLabel);
  rowCheckboxInput = (text: string) =>
    this.rowByText(text).locator(this.getTestData().selectors.checkboxInput);
  deleteIcon = (text: string) =>
    this.rowByText(text).locator(this.getTestData().selectors.firstButton);
  editIcon = (text: string) =>
    this.rowByText(text).locator(this.getTestData().selectors.lastButton);
  noRecordsMessage = this.page
    .locator(this.getTestData().selectors.textSpan)
    .getByText(this.getTestData().messages.noRecords, { exact: true });
  recordsFoundText = this.findLocator(
    "patternText",
    this.getTestData().messages.recordsFoundPattern,
  );
  columnHeader = (column: ColumnName) =>
    this.tableHeaders.filter({ hasText: this.getTestData().columns[column] });
  sortIcon = (column: ColumnName) =>
    this.columnHeader(column).locator(this.getTestData().selectors.sortIcon);
  sortOption = (column: ColumnName, order: SortOrderName) =>
    this.columnHeader(column)
      .locator(this.getTestData().selectors.sortOptionItem)
      .getByText(this.getTestData().sortOrders[order], { exact: true });
  confirmDialog = this.findLocator("dialog", "");
  confirmDialogHeading = this.findLocator(
    "text",
    this.getTestData().dialog.heading,
  );
  confirmDialogBody = this.findLocator("text", this.getTestData().dialog.body);
  confirmDialogCloseButton = this.confirmDialog
    .locator(this.getTestData().selectors.button)
    .getByText(this.getTestData().buttons.closeDialog, { exact: true });
  confirmDialogCancelButton = this.buttonByName("cancelDelete");
  confirmDialogDeleteButton = this.buttonByName("confirmDelete");

  async createUserRecordViaApi(username = this.generateValue("username")) {
    const { api, userDetails } = this.getTestData();
    const password = this.generateValue("password");

    if (!CommonPage.cachedEmpNumber) {
      const empJson = await this.apiGet<{ data: { empNumber: number }[] }>(
        api.employees,
      );
      CommonPage.cachedEmpNumber = empJson.data[0].empNumber;
    }

    const res = await this.apiPost<{ data?: { id: number } }>(api.users, {
      username,
      password,
      status: userDetails.created.isEnabled,
      userRoleId: userDetails.created.roleId,
      empNumber: CommonPage.cachedEmpNumber,
    });
    return { username, id: res.data?.id };
  }

  async createCategoryRecordViaApi(name = this.generateValue("jobCategory")) {
    const { api } = this.getTestData();
    const res = await this.apiPost<{ data?: { id: number } }>(
      api.jobCategories,
      { name },
    );
    return { name, id: res.data?.id };
  }

  async reloadAndWaitForTable() {
    await this.page.reload({ waitUntil: "commit" });
    await this.waitUtils.waitForDomContentLoaded();
    await this.waitUtils.waitForPageLoad();
    await this.waitForTableReady();
  }

  async openPageByUrl(name: PageName) {
    const { path } = this.getTestData().pages[name];
    await this.resetPageState();
    if (!this.waitUtils.hasUrlPart(path)) {
      await this.openPath(path);
    }
    await this.waitForTableReady();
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
    if (await this.waitUtils.isVisibleNow(this.anyCancelButton)) {
      await this.clickElement(this.anyCancelButton);
      await this.waitUtils.waitUntilHidden(this.confirmDialog);
      await this.waitForTableReady();
    }
  }

  async waitForLoader() {
    await this.waitUtils.waitForSpinnerToHide(this.loadingSpinner);
  }

  async waitForTableReady() {
    await this.waitForLoader();
    await this.waitUtils.waitUntilVisible(this.table);
    await this.waitUtils.waitForNonEmptyList(
      this.tableRows.or(this.noRecordsMessage),
    );
  }

  async getTableRowCount() {
    await this.waitForTableReady();
    return await this.waitUtils.getMatchCount(this.tableRows);
  }

  async getColumnValues(column: ColumnName) {
    await this.waitForTableReady();
    const { columns, selectors } = this.getTestData();
    const label = columns[column];
    const headers = await this.tableHeaders.allInnerTexts();
    const columnIndex = headers.findIndex((text) =>
      text.trim().startsWith(label),
    );
    return await this.tableRows.evaluateAll(
      (rows, { idx, cellSelector }) =>
        rows.map(
          (row) =>
            row.querySelectorAll(cellSelector)[idx]?.textContent?.trim() ?? "",
        ),
      { idx: columnIndex, cellSelector: selectors.tableCell },
    );
  }

  async getRealColumnValues(column: ColumnName, prefix: PrefixName) {
    const ignoredPrefix = this.getTestData().prefixes[prefix];
    const allValues = await this.getColumnValues(column);
    return allValues.filter((value) => !value.startsWith(ignoredPrefix));
  }

  async captureTableSnapshot(column: ColumnName) {
    const count = await this.getTableRowCount();
    const values = await this.getColumnValues(column);
    return { count, values };
  }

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

    const optionTexts = (await this.autocompleteOptions.allTextContents()).map(
      (text) => text.trim(),
    );
    const uniqueOption = optionTexts.find(
      (text) => optionTexts.indexOf(text) === optionTexts.lastIndexOf(text),
    );
    const selectedOption = uniqueOption || optionTexts[0];

    await this.clickElement(this.optionByName(selectedOption));
    await this.waitUtils.waitForInputValue(
      this.fieldByName("input", name),
      selectedOption,
    );
  }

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

  async addRecord(fieldName: FieldName, value: string) {
    await this.clickAddButton();
    await this.enterField(fieldName, value);
    await this.saveAndReturnToList();
    return value;
  }

  async cancelAddRecord(
    prefix: PrefixName,
    fillDraft: (draftValue: string) => Promise<void>,
  ) {
    const unsavedValue = this.generateValue(prefix);
    await this.clickAddButton();
    await fillDraft(unsavedValue);
    await this.clickCancelButton();
    return unsavedValue;
  }

  async editRecord(
    currentValue: string,
    fieldName: FieldName,
    prefix: PrefixName,
    fillUpdated: (nextValue: string) => Promise<void>,
  ) {
    const updatedValue = this.generateValue(prefix);
    await this.openEditRecord(currentValue, fieldName);
    await fillUpdated(updatedValue);
    await this.saveAndReturnToList();
    return updatedValue;
  }

  async cancelEditRecord(
    currentValue: string,
    fieldName: FieldName,
    prefix: PrefixName,
    fillDraft: (draftValue: string) => Promise<void>,
  ) {
    const unsavedValue = this.generateValue(prefix);
    await this.openEditRecord(currentValue, fieldName);
    await fillDraft(unsavedValue);
    await this.clickCancelButton();
    return unsavedValue;
  }

  async clickDeleteIcon(text: string) {
    await this.clickElement(this.deleteIcon(text));
  }

  async deleteRecordIfExists(text: string) {
    await this.waitUtils.waitUntilVisible(
      this.rowByText(text).or(this.noRecordsMessage),
    );
    if ((await this.waitUtils.getMatchCount(this.rowByText(text))) > 0) {
      await this.clickDeleteIcon(text);
      await this.clickConfirmDelete();
    }
  }

  async cancelDeleteRecord(text: string) {
    await this.clickDeleteIcon(text);
    await this.clickCancelDelete();
  }

  async selectMultipleRecords(texts: string[]) {
    for (const text of texts) {
      await this.selectRowCheckbox(text);
    }
  }

  async deleteMultipleRecords(texts: string[]) {
    await this.selectMultipleRecords(texts);
    await this.clickDeleteSelected();
    await this.clickConfirmDelete();
  }

  async cancelDeleteMultipleRecords(texts: string[]) {
    await this.selectMultipleRecords(texts);
    await this.clickDeleteSelected();
    await this.clickCancelDelete();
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

  async verifyRecordsFoundCount() {
    const rowCount = await this.getTableRowCount();
    await AssertUtils.verifyContainsText(
      this.recordsFoundText,
      `(${rowCount})`,
    );
  }

  async verifyTableRowCount(expectedCount: number) {
    await AssertUtils.verifyCount(this.tableRows, expectedCount);
  }

  async verifyTableUnchanged(
    column: ColumnName,
    prefix: PrefixName,
    expectedValues: string[],
  ) {
    const ignoredPrefix = this.getTestData().prefixes[prefix];
    const baseline = expectedValues.filter(
      (value) => !value.startsWith(ignoredPrefix),
    );
    await this.waitUtils.waitForValue(
      () => this.getRealColumnValues(column, prefix),
      baseline,
    );
  }

  async verifyRecordExists(text: string) {
    await AssertUtils.verifyVisible(this.rowByText(text));
  }

  async verifyRecordNotExists(text: string) {
    await this.waitUtils.waitUntilHidden(this.rowByText(text));
  }

  async verifyColumnSorting(
    column: ColumnName,
    firstValue: string,
    secondValue: string,
  ) {
    await AssertUtils.verifyVisible(this.rowByText(firstValue));
    await AssertUtils.verifyVisible(this.rowByText(secondValue));

    const defaultList = await this.getColumnValues(column);
    AssertUtils.verifyListContains(defaultList, firstValue);
    AssertUtils.verifyListContains(defaultList, secondValue);

    const isAscending =
      defaultList.indexOf(firstValue) < defaultList.indexOf(secondValue);
    await this.sortColumn(column, isAscending ? "descending" : "ascending");

    await this.waitUtils.waitForValue(async () => {
      const sortedList = await this.getColumnValues(column);
      return sortedList.indexOf(firstValue) < sortedList.indexOf(secondValue);
    }, !isAscending);
  }

  async verifyBrokenLink(path: string) {
    const { baseUrl, statusCodes } = this.getTestData();
    const url = `${baseUrl}${path}`;
    const status = await this.getResponseStatus(url);

    AssertUtils.verifyBooleanEquals(status === statusCodes.notFound, true);
    await this.openUrl(url).catch(() => undefined);
    await this.waitUtils.waitUntilHidden(this.table);
  }
}
