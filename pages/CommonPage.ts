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
  private static cachedEmployeeNumber?: number;

  dashboard = new DashboardPage(this.page);
  loadingSpinner = this.findLocator("spinner", "");
  pageHeading = this.findLocator("pageHeading", "");
  requiredHint = this.findLocator(
    "text",
    this.getTestData().messages.requiredHint,
  );
  buttonByName = (buttonKey: ButtonName) =>
    this.findLocator(
      "patternText",
      `^\\W*${this.getTestData().buttons[buttonKey]}\\W*$`,
    );
  anyCancelButton = this.buttonByName("cancelDelete").or(
    this.buttonByName("cancel"),
  );
  fieldByName = (locatorType: FieldLocatorType, fieldKey: FieldName) =>
    this.findLocator(locatorType, this.getTestData().fields[fieldKey]);
  menuByName = (menuLabel: string) => this.findLocator("menu", menuLabel);
  menuItemByName = (menuItemLabel: string) =>
    this.findLocator("menuitem", menuItemLabel);
  optionByName = (optionLabel: string) =>
    this.findLocator("option", optionLabel);
  autocompleteOptions = this.findLocator("option", "").filter({
    hasNotText: new RegExp(
      this.getTestData().messages.autocompleteSkip.join("|"),
    ),
  });
  table = this.findLocator("table", "");
  tableHeaders = this.findLocator("tableHeaders", "");
  tableRows = this.findLocator("tableRows", "");
  rowByText = (cellText: string) =>
    this.tableRows.filter({
      has: this.findLocator("text", cellText),
    });
  rowCheckbox = (cellText: string) =>
    this.rowByText(cellText).locator(this.getTestData().selectors.fieldLabel);
  rowCheckboxInput = (cellText: string) =>
    this.rowByText(cellText).locator(
      this.getTestData().selectors.checkboxInput,
    );
  deleteIcon = (cellText: string) =>
    this.rowByText(cellText).locator(this.getTestData().selectors.firstButton);
  editIcon = (cellText: string) =>
    this.rowByText(cellText).locator(this.getTestData().selectors.lastButton);
  noRecordsMessage = this.page
    .locator(this.getTestData().selectors.textSpan)
    .getByText(this.getTestData().messages.noRecords, { exact: true });
  recordsFoundText = this.findLocator(
    "patternText",
    this.getTestData().messages.recordsFoundPattern,
  );
  columnHeader = (columnKey: ColumnName) =>
    this.tableHeaders.filter({
      hasText: this.getTestData().columns[columnKey],
    });
  sortIcon = (columnKey: ColumnName) =>
    this.columnHeader(columnKey).locator(this.getTestData().selectors.sortIcon);
  sortOption = (columnKey: ColumnName, sortOrderKey: SortOrderName) =>
    this.columnHeader(columnKey)
      .locator(this.getTestData().selectors.sortOptionItem)
      .getByText(this.getTestData().sortOrders[sortOrderKey], { exact: true });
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

  async createUserRecordViaApi(username = this.generateRandomText("username")) {
    const testData = this.getTestData();
    const generatedPassword = this.generateRandomText("password");

    if (!CommonPage.cachedEmployeeNumber) {
      const employeeResponse = await this.apiGet(testData.api.employees);
      CommonPage.cachedEmployeeNumber = employeeResponse.data[0].empNumber;
    }

    const createUserResponse = await this.apiPost(testData.api.users, {
      username: username,
      password: generatedPassword,
      status: testData.userDetails.created.isEnabled,
      userRoleId: testData.userDetails.created.roleId,
      empNumber: CommonPage.cachedEmployeeNumber,
    });
    return { username: username, id: createUserResponse.data?.id };
  }

  async createCategoryRecordViaApi(
    name = this.generateRandomText("jobCategory"),
  ) {
    const apiEndpoints = this.getTestData().api;
    const createCategoryResponse = await this.apiPost(
      apiEndpoints.jobCategories,
      { name: name },
    );
    return { name: name, id: createCategoryResponse.data?.id };
  }

  async reloadAndWaitForTable() {
    await this.waitUtils.reloadCurrentPage();
    await this.waitForTableReady();
  }

  async openPageByUrl(pageKey: PageName) {
    const pagePath = this.getTestData().pages[pageKey].path;
    await this.resetPageState();
    if (!this.waitUtils.hasUrlPart(pagePath)) {
      await this.openPath(pagePath);
    }
    await this.waitForTableReady();
  }

  async openPageViaMenu(pageKey: PageName) {
    const pageConfiguration = this.getTestData().pages[pageKey];
    await this.resetPageState();
    await this.dashboard.openAdminModule();
    await this.waitForTableReady();
    await this.clickElement(this.menuByName(pageConfiguration.menu));
    await this.clickElement(this.menuItemByName(pageConfiguration.menuItem));
    await this.waitUtils.waitForUrlContains(pageConfiguration.path);
    await this.waitForTableReady();
  }

  async resetPageState() {
    const isCancelVisible = await this.waitUtils.isVisibleNow(
      this.anyCancelButton,
    );
    if (isCancelVisible) {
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

  async getColumnValues(columnKey: ColumnName) {
    await this.waitForTableReady();
    const testData = this.getTestData();
    const expectedColumnLabel = testData.columns[columnKey];
    const headerTexts = await this.tableHeaders.allInnerTexts();
    const targetColumnIndex = headerTexts.findIndex((headerText) =>
      headerText.trim().startsWith(expectedColumnLabel),
    );
    return await this.tableRows.evaluateAll(
      (tableRowElements, evaluationArguments) =>
        tableRowElements.map(
          (rowElement) =>
            rowElement
              .querySelectorAll(evaluationArguments.cellSelector)
              [evaluationArguments.columnIndex]?.textContent?.trim() ?? "",
        ),
      {
        columnIndex: targetColumnIndex,
        cellSelector: testData.selectors.tableCell,
      },
    );
  }

  async getRealColumnValues(columnKey: ColumnName, prefixKey: PrefixName) {
    const temporaryRecordPrefix = this.getTestData().prefixes[prefixKey];
    const allColumnValues = await this.getColumnValues(columnKey);
    return allColumnValues.filter(
      (cellValue) => !cellValue.startsWith(temporaryRecordPrefix),
    );
  }

  async captureTableSnapshot(columnKey: ColumnName) {
    const columnValues = await this.getColumnValues(columnKey);
    return { values: columnValues };
  }

  async enterField(fieldKey: FieldName, valueToEnter: string) {
    await this.enterText(this.fieldByName("input", fieldKey), valueToEnter);
  }

  async selectDropdown(fieldKey: FieldName, optionLabel: string) {
    await this.clickElement(this.fieldByName("dropdown", fieldKey));
    await this.clickElement(this.optionByName(optionLabel));
  }

  async toggleField(fieldKey: FieldName) {
    await this.clickElement(this.fieldByName("checkbox", fieldKey));
  }

  async selectAutocomplete(fieldKey: FieldName, searchText: string) {
    await this.enterField(fieldKey, searchText);
    await this.waitUtils.waitForNonEmptyList(this.autocompleteOptions);
    const matchingOption = this.optionByName(searchText);
    await this.clickElement(matchingOption);
    await this.waitUtils.waitForInputValue(
      this.fieldByName("input", fieldKey),
      searchText,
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

  async selectRowCheckbox(recordText: string) {
    await this.clickElement(this.rowCheckbox(recordText));
    await this.waitUtils.waitUntilChecked(this.rowCheckboxInput(recordText));
  }

  async openEditRecord(recordText: string, fieldKey: FieldName) {
    await this.clickElement(this.editIcon(recordText));
    await this.waitForLoader();
    await this.waitUtils.waitForInputValue(
      this.fieldByName("input", fieldKey),
      recordText,
    );
  }

  async addRecord(fieldKey: FieldName, recordValue: string) {
    await this.clickAddButton();
    await this.enterField(fieldKey, recordValue);
    await this.saveAndReturnToList();
    return recordValue;
  }

  async cancelAddRecord(
    prefixKey: PrefixName,
    fillDraftValues: (draftValue: string) => Promise<void>,
  ) {
    const unsavedValue = this.generateRandomText(prefixKey);
    await this.clickAddButton();
    await fillDraftValues(unsavedValue);
    await this.clickCancelButton();
    return unsavedValue;
  }

  async editRecord(
    currentRecordValue: string,
    fieldKey: FieldName,
    prefixKey: PrefixName,
    fillUpdatedValues: (updatedValue: string) => Promise<void>,
  ) {
    const updatedValue = this.generateRandomText(prefixKey);
    await this.openEditRecord(currentRecordValue, fieldKey);
    await fillUpdatedValues(updatedValue);
    await this.saveAndReturnToList();
    return updatedValue;
  }

  async cancelEditRecord(
    currentRecordValue: string,
    fieldKey: FieldName,
    prefixKey: PrefixName,
    fillDraftValues: (draftValue: string) => Promise<void>,
  ) {
    const unsavedValue = this.generateRandomText(prefixKey);
    await this.openEditRecord(currentRecordValue, fieldKey);
    await fillDraftValues(unsavedValue);
    await this.clickCancelButton();
    return unsavedValue;
  }

  async clickDeleteIcon(recordText: string) {
    await this.clickElement(this.deleteIcon(recordText));
  }

  async deleteRecordIfExists(recordText: string) {
    await this.waitUtils.waitUntilVisible(
      this.rowByText(recordText).or(this.noRecordsMessage),
    );
    const matchingRowCount = await this.waitUtils.getMatchCount(
      this.rowByText(recordText),
    );
    if (matchingRowCount > 0) {
      await this.clickDeleteIcon(recordText);
      await this.clickConfirmDelete();
    }
  }

  async cancelDeleteRecord(recordText: string) {
    await this.clickDeleteIcon(recordText);
    await this.clickCancelDelete();
  }

  async selectMultipleRecords(recordTexts: string[]) {
    for (const recordText of recordTexts) {
      await this.selectRowCheckbox(recordText);
    }
  }

  async deleteMultipleRecords(recordTexts: string[]) {
    await this.selectMultipleRecords(recordTexts);
    await this.clickDeleteSelected();
    await this.clickConfirmDelete();
  }

  async cancelDeleteMultipleRecords(recordTexts: string[]) {
    await this.selectMultipleRecords(recordTexts);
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

  async sortColumn(columnKey: ColumnName, sortOrderKey: SortOrderName) {
    await this.clickElement(this.sortIcon(columnKey));
    await this.clickElement(this.sortOption(columnKey, sortOrderKey));
    await this.waitForLoader();
  }

  async verifyPageHeading(expectedTitle: string) {
    await AssertUtils.verifyExactText(this.pageHeading, expectedTitle);
  }

  async verifyFormUI(formKey: FormName) {
    const formConfiguration = this.getTestData().forms[formKey];
    await this.verifyPageHeading(formConfiguration.heading);
    for (const fieldKey of formConfiguration.fields as FieldName[]) {
      await AssertUtils.verifyVisible(this.fieldByName("label", fieldKey));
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

  async verifyFieldValidationError(
    fieldKey: FieldName,
    expectedErrorMessage: string,
  ) {
    await AssertUtils.verifyContainsText(
      this.fieldByName("error", fieldKey),
      expectedErrorMessage,
    );
  }

  async verifyFieldError(
    fieldKey: FieldName,
    valueToEnter: string,
    expectedErrorMessage: string,
  ) {
    await this.enterField(fieldKey, valueToEnter);
    await this.clickSaveButton();
    await this.verifyFieldValidationError(fieldKey, expectedErrorMessage);
  }

  async verifyNoRecordsFound() {
    await AssertUtils.verifyVisible(this.noRecordsMessage);
  }

  async verifyRecordsFoundCount() {
    const visibleRowCount = await this.getTableRowCount();
    await AssertUtils.verifyContainsText(
      this.recordsFoundText,
      `(${visibleRowCount})`,
    );
  }

  async verifyTableRowCount(expectedRowCount: number) {
    await AssertUtils.verifyCount(this.tableRows, expectedRowCount);
  }

  async verifyTableUnchanged(
    columnKey: ColumnName,
    prefixKey: PrefixName,
    expectedValues: string[],
  ) {
    const temporaryRecordPrefix = this.getTestData().prefixes[prefixKey];
    const baselineValues = expectedValues.filter(
      (cellValue) => !cellValue.startsWith(temporaryRecordPrefix),
    );
    await this.waitUtils.waitForValue(
      () => this.getRealColumnValues(columnKey, prefixKey),
      baselineValues,
    );
  }

  async verifyRecordExists(recordText: string) {
    await AssertUtils.verifyVisible(this.rowByText(recordText));
  }

  async verifyRecordNotExists(recordText: string) {
    await this.waitUtils.waitUntilHidden(this.rowByText(recordText));
  }

  async verifyColumnSorting(
    columnKey: ColumnName,
    firstValue: string,
    secondValue: string,
  ) {
    await AssertUtils.verifyVisible(this.rowByText(firstValue));
    await AssertUtils.verifyVisible(this.rowByText(secondValue));

    const landingValues = await this.getColumnValues(columnKey);
    AssertUtils.verifyListContains(landingValues, firstValue);
    AssertUtils.verifyListContains(landingValues, secondValue);

    const isLandingAscending =
      landingValues.indexOf(firstValue) < landingValues.indexOf(secondValue);
    let initialSortOrder: SortOrderName = "descending";
    let oppositeSortOrder: SortOrderName = "ascending";
    if (isLandingAscending) {
      initialSortOrder = "ascending";
      oppositeSortOrder = "descending";
    }

    await this.sortColumn(columnKey, oppositeSortOrder);
    await this.waitUtils.waitForValue(async () => {
      const oppositeSortedValues = await this.getColumnValues(columnKey);
      return (
        oppositeSortedValues.indexOf(firstValue) <
        oppositeSortedValues.indexOf(secondValue)
      );
    }, !isLandingAscending);

    await this.sortColumn(columnKey, initialSortOrder);
    await this.waitUtils.waitForValue(async () => {
      const restoredSortedValues = await this.getColumnValues(columnKey);
      return (
        restoredSortedValues.indexOf(firstValue) <
        restoredSortedValues.indexOf(secondValue)
      );
    }, isLandingAscending);
  }

  async verifyBrokenLink(relativePath: string, simulatedStatusCode?: number) {
    const testData = this.getTestData();
    const targetUrl = `${testData.baseUrl}${relativePath}`;

    if (simulatedStatusCode) {
      await this.page.route(targetUrl, async (interceptedRoute) => {
        await interceptedRoute.fulfill({
          status: simulatedStatusCode,
        });
      });
    } else {
      const httpStatusCode = await this.getResponseStatus(targetUrl);
      const isBrokenHttpStatus =
        httpStatusCode >= testData.statusCodes.notFound;
      AssertUtils.verifyBooleanEquals(isBrokenHttpStatus, true);
    }

    try {
      await this.openUrl(targetUrl);
    } catch {
      await this.page.unroute(targetUrl);
      await this.waitUtils.waitUntilHidden(this.table);
      return;
    }
    await this.page.unroute(targetUrl);
    await this.waitUtils.waitUntilHidden(this.table);
  }
}
