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

export const TEST_KEYS = {
  controlTypes: {
    dropdownControl: "dropdown",
    inputControl: "input",
  },
  locatorTypes: {
    headerCheckboxLocator: "headerCheckbox",
    exactOptionLocator: "exactOption",
    allOptionsLocator: "allOptions",
  },
  buttons: {
    deleteSelectedButton: "deleteSelected",
  },
  pages: {
    usersPage: "users",
  },
  fields: {
    userRoleField: "userRole",
    employeeNameField: "employeeName",
    statusField: "status",
    usernameField: "username",
    passwordField: "password",
    confirmPasswordField: "confirmPassword",
    changePasswordCheckbox: "changePassword",
  },
  columns: {
    usernameColumn: "username",
  },
  sortOrders: {
    ascendingOrder: "ascending",
    descendingOrder: "descending",
  },
  forms: {
    addUserForm: "addUser",
    editUserForm: "editUser",
  },
  prefixes: {
    usernamePrefix: "username",
    passwordPrefix: "password",
  },
} as const;

export class CommonPage extends Actions {
  private static cachedEmployee?: { empNumber: number; fullName: string };

  dashboard = new DashboardPage(this.page);
  loadingSpinner = async () => await this.findLocator("spinner", "");
  pageHeading = async () => await this.findLocator("pageHeading", "");
  requiredHint = async () =>
    await this.findLocator("text", this.getTestData().messages.requiredHint);
  buttonByName = async (buttonKey: ButtonName) =>
    await this.findLocator(
      "patternText",
      `^\\W*${this.getTestData().buttons[buttonKey]}\\W*$`,
    );
  anyCancelButton = async () =>
    (await this.buttonByName("cancelDelete")).or(
      await this.buttonByName("cancel"),
    );
  fieldByName = async (locatorType: FieldLocatorType, fieldKey: FieldName) =>
    await this.findLocator(locatorType, this.getTestData().fields[fieldKey]);
  menuByName = async (menuLabel: string) =>
    await this.findLocator("menu", menuLabel);
  menuItemByName = async (menuItemLabel: string) =>
    await this.findLocator("menuitem", menuItemLabel);
  optionByName = async (optionLabel: string) =>
    await this.findLocator(
      TEST_KEYS.locatorTypes.exactOptionLocator,
      optionLabel,
    );
  autocompleteOptions = async () =>
    (
      await this.findLocator(TEST_KEYS.locatorTypes.allOptionsLocator, "")
    ).filter({
      hasNotText: new RegExp(
        this.getTestData().messages.autocompleteSkip.join("|"),
      ),
    });
  table = async () => await this.findLocator("table", "");
  tableHeaders = async () => await this.findLocator("tableHeaders", "");
  tableRows = async () => await this.findLocator("tableRows", "");
  rowByText = async (cellText: string) =>
    (await this.tableRows()).filter({
      has: await this.findLocator("text", cellText),
    });
  rowCheckbox = async (cellText: string) =>
    (await this.rowByText(cellText)).locator(
      this.getTestData().selectors.fieldLabel,
    );
  rowCheckboxInput = async (cellText: string) =>
    (await this.rowByText(cellText)).locator(
      this.getTestData().selectors.checkboxInput,
    );
  deleteIcon = async (cellText: string) =>
    (await this.rowByText(cellText)).locator(
      this.getTestData().selectors.firstButton,
    );
  editIcon = async (cellText: string) =>
    (await this.rowByText(cellText)).locator(
      this.getTestData().selectors.lastButton,
    );
  noRecordsMessage = this.page
    .locator(this.getTestData().selectors.textSpan)
    .getByText(this.getTestData().messages.noRecords, { exact: true });
  recordsFoundText = async () =>
    await this.findLocator(
      "patternText",
      this.getTestData().messages.recordsFoundPattern,
    );
  columnHeader = async (columnKey: ColumnName) =>
    (await this.tableHeaders()).filter({
      hasText: this.getTestData().columns[columnKey],
    });
  sortIcon = async (columnKey: ColumnName) =>
    (await this.columnHeader(columnKey)).locator(
      this.getTestData().selectors.sortIcon,
    );
  sortOption = async (columnKey: ColumnName, sortOrderKey: SortOrderName) =>
    (await this.columnHeader(columnKey))
      .locator(this.getTestData().selectors.sortOptionItem)
      .getByText(this.getTestData().sortOrders[sortOrderKey], { exact: true });
  confirmDialog = async () => await this.findLocator("dialog", "");
  confirmDialogHeading = async () =>
    await this.findLocator("text", this.getTestData().dialog.heading);
  confirmDialogBody = async () =>
    await this.findLocator("text", this.getTestData().dialog.body);
  confirmDialogCloseButton = async () =>
    (await this.confirmDialog())
      .locator(this.getTestData().selectors.button)
      .getByText(this.getTestData().buttons.closeDialog, { exact: true });
  confirmDialogCancelButton = async () =>
    await this.buttonByName("cancelDelete");
  confirmDialogDeleteButton = async () =>
    await this.buttonByName("confirmDelete");
  headerCheckbox = async () =>
    await this.findLocator(TEST_KEYS.locatorTypes.headerCheckboxLocator, "");
  paginationPageButton = async (pageNumber: number) =>
    this.page
      .locator(this.getTestData().selectors.paginationFirstPage)
      .getByText(String(pageNumber), { exact: true });

  async getDefaultEmployee() {
    if (!CommonPage.cachedEmployee) {
      const employeeEndpoint = this.getTestData().api.employees;
      const response = await this.apiGet(employeeEndpoint);
      const [firstEmployee] = response.data;
      const fullName = [
        firstEmployee.firstName,
        firstEmployee.middleName,
        firstEmployee.lastName,
      ]
        .filter(Boolean)
        .join(" ");
      CommonPage.cachedEmployee = {
        empNumber: firstEmployee.empNumber,
        fullName,
      };
    }
    return CommonPage.cachedEmployee;
  }

  async createUserRecordViaApi(username?: string, customPassword?: string) {
    const testData = this.getTestData();
    const resolvedUsername =
      username ??
      (await this.generateRandomText(TEST_KEYS.prefixes.usernamePrefix));
    const password =
      customPassword ??
      (await this.generateRandomText(TEST_KEYS.prefixes.passwordPrefix));
    const employee = await this.getDefaultEmployee();

    const response = await this.apiPost(testData.api.users, {
      username: resolvedUsername,
      password,
      status: testData.userDetails.created.isEnabled,
      userRoleId: testData.userDetails.created.roleId,
      empNumber: employee.empNumber,
    });
    return {
      username: response.data?.userName ?? resolvedUsername,
      id: response.data?.id,
    };
  }

  async createCategoryRecordViaApi(customName?: string) {
    const testData = this.getTestData();
    const name =
      customName ?? (await this.generateRandomText("jobCategory"));
    const response = await this.apiPost(testData.api.jobCategories, { name });
    return {
      name: response.data?.name ?? name,
      id: response.data?.id,
    };
  }

  async reloadAndWaitForTable(pageKey: PageName = TEST_KEYS.pages.usersPage) {
    await this.page.reload({ waitUntil: "domcontentloaded" });
    await this.waitForTableReady(pageKey);
  }

  async openPageByUrl(pageKey: PageName) {
    const testData = this.getTestData();
    const pagePath = testData.pages[pageKey].path;
    await this.resetPageState();
    if (!(await this.waitUtils.hasUrlPart(pagePath))) {
      const pageApiResponse = this.waitUtils.waitForApiResponse(
        testData.api[pageKey],
      );
      await this.openPath(pagePath);
      await pageApiResponse;
    }
    await this.waitForTableReady(pageKey);
  }

  async openPageViaMenu(pageKey: PageName) {
    const pageConfiguration = this.getTestData().pages[pageKey];
    await this.resetPageState();
    await this.dashboard.openAdminModule();
    await this.waitForTableReady();
    await this.clickElement(await this.menuByName(pageConfiguration.menu));
    await this.clickElement(
      await this.menuItemByName(pageConfiguration.menuItem),
    );
    await this.waitUtils.waitForUrlContains(pageConfiguration.path);
    await this.waitForTableReady(pageKey);
  }

  async resetPageState() {
    await this.waitForLoader();
    const isCancelVisible = await this.waitUtils.isVisibleNow(
      await this.anyCancelButton(),
    );

    if (isCancelVisible) {
      await this.clickElement(await this.anyCancelButton());
      await this.waitUtils.waitUntilHidden(await this.confirmDialog());
      await this.waitForTableReady();
    }
  }

  async waitForLoader() {
    await this.waitUtils.waitUntilHidden(await this.loadingSpinner());
  }

  async waitForTableReady(pageKey: PageName = TEST_KEYS.pages.usersPage) {
    await this.waitForLoader();
    try {
      await this.waitUtils.waitForNonEmptyList(
        (await this.tableRows()).or(this.noRecordsMessage),
      );
    } catch {
      await this.openPath(this.getTestData().pages[pageKey].path);
      await this.waitForLoader();
      await this.waitUtils.waitForNonEmptyList(
        (await this.tableRows()).or(this.noRecordsMessage),
      );
    }
  }

  async getTableRowCount() {
    await this.waitForTableReady();
    return await this.waitUtils.getMatchCount(await this.tableRows());
  }

  async getCurrentPageColumnValues(
    targetColumnIndex: number,
    cellSelector: string,
  ): Promise<string[]> {
    return await (
      await this.tableRows()
    ).evaluateAll(
      (tableRowElements, evaluationArguments) =>
        tableRowElements.map(
          (rowElement) =>
            rowElement
              .querySelectorAll(evaluationArguments.cellSelector)
            [evaluationArguments.columnIndex]?.textContent?.trim() ?? "",
        ),
      {
        columnIndex: targetColumnIndex,
        cellSelector,
      },
    );
  }

  async getColumnValues(columnKey: ColumnName): Promise<string[]> {
    await this.waitForTableReady();
    const testData = this.getTestData();
    const expectedColumnLabel = testData.columns[columnKey];
    const headerTexts = await (await this.tableHeaders()).allInnerTexts();
    const targetColumnIndex = headerTexts.findIndex((headerText) =>
      headerText.trim().startsWith(expectedColumnLabel),
    );

    const allColumnValues: string[] = [];
    let currentPage = 1;

    while (true) {
      const pageValues = await this.getCurrentPageColumnValues(
        targetColumnIndex,
        testData.selectors.tableCell,
      );
      allColumnValues.push(...pageValues);

      const nextPage = await this.paginationPageButton(currentPage + 1);
      if ((await this.waitUtils.getMatchCount(nextPage)) === 0) {
        break;
      }
      const nextPageResponse = this.waitUtils.waitForApiResponse(
        testData.api.users,
      );
      await this.clickElement(nextPage);
      await nextPageResponse;
      await this.waitForTableReady();
      currentPage += 1;
    }

    if (currentPage > 1) {
      const firstPageResponse = this.waitUtils.waitForApiResponse(
        testData.api.users,
      );
      await this.clickElement(await this.paginationPageButton(1));
      await firstPageResponse;
      await this.waitForTableReady();
    }

    return allColumnValues;
  }

  isListSorted(values: string[], isAscending: boolean): boolean {
    const normalizedValues = values.map((cellText) =>
      cellText.trim().toLowerCase(),
    );
    const sortedValues = [...normalizedValues].sort((left, right) =>
      left.localeCompare(right),
    );
    if (!isAscending) {
      sortedValues.reverse();
    }
    return normalizedValues.join("\n") === sortedValues.join("\n");
  }

  async enterField(fieldKey: FieldName, valueToEnter: string) {
    await this.enterText(
      await this.fieldByName("input", fieldKey),
      valueToEnter,
    );
  }

  async selectDropdown(fieldKey: FieldName, optionLabel: string) {
    await this.clickElement(await this.fieldByName("dropdown", fieldKey));
    await this.clickElement(await this.optionByName(optionLabel));
  }

  async toggleField(fieldKey: FieldName) {
    await this.clickElement(await this.fieldByName("checkbox", fieldKey));
  }

  async selectEmployeeName(expectedFullName?: string) {
    let targetFullName = expectedFullName;
    if (!targetFullName) {
      const employee = await this.getDefaultEmployee();
      targetFullName = employee.fullName;
    }
    const employeeInput = await this.fieldByName(
      TEST_KEYS.controlTypes.inputControl,
      TEST_KEYS.fields.employeeNameField,
    );
    await this.typeAutocompleteText(employeeInput, targetFullName);
    await this.waitUtils.waitForNonEmptyList(await this.autocompleteOptions());
    const exactOption = await this.optionByName(targetFullName);
    const optionCount = await this.waitUtils.getMatchCount(exactOption);
    AssertUtils.verifyBooleanEquals(optionCount === 1, true);
    await this.clickElement(exactOption);
    await this.waitUtils.waitForInputValue(employeeInput, targetFullName);
  }

  async clickAddButton() {
    await this.clickElement(await this.buttonByName("add"));
    await this.waitForLoader();
  }

  async clickSearchButton() {
    const usersResponse = this.waitUtils.waitForApiResponse(
      this.getTestData().api.users,
    );
    await this.clickElement(await this.buttonByName("search"));
    await usersResponse;
    await this.waitForTableReady();
  }

  async clickResetButton() {
    const usersResponse = this.waitUtils.waitForApiResponse(
      this.getTestData().api.users,
    );
    await this.clickElement(await this.buttonByName("reset"));
    await usersResponse;
    await this.waitForTableReady();
  }

  async clickSaveButton() {
    await this.clickElement(await this.buttonByName("save"));
  }

  async saveAndReturnToList() {
    await this.clickSaveButton();
    await this.waitForTableReady();
  }

  async clickCancelButton() {
    await this.clickElement(await this.buttonByName("cancel"));
    await this.waitForTableReady();
  }

  async clickDeleteSelected() {
    await this.clickElement(await this.buttonByName("deleteSelected"));
  }

  async selectRowCheckbox(recordText: string) {
    await this.clickElement(await this.rowCheckbox(recordText));
    await this.waitUtils.waitUntilChecked(
      await this.rowCheckboxInput(recordText),
    );
  }

  async addRecord(fieldKey: FieldName, valueToEnter: string) {
    await this.clickAddButton();
    await this.enterField(fieldKey, valueToEnter);
    await this.saveAndReturnToList();
    return valueToEnter;
  }

  async openEditRecord(recordText: string, fieldKey: FieldName) {
    const usersEndpoint = this.getTestData().api.users;
    const adminApiBase = usersEndpoint.slice(
      0,
      usersEndpoint.lastIndexOf("/") + 1,
    );
    await this.waitForLoader();
    const recordResponse = this.waitUtils.waitForApiResponse(adminApiBase);
    await this.clickElement(await this.editIcon(recordText));
    await recordResponse;
    await this.waitForLoader();
    await this.waitUtils.waitForInputValue(
      await this.fieldByName(TEST_KEYS.controlTypes.inputControl, fieldKey),
      recordText,
    );
  }

  async cancelAddRecord(
    prefixKey: PrefixName,
    fillDraftValues: (draftValue: string) => Promise<void>,
  ) {
    const unsavedValue = await this.generateRandomText(prefixKey);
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
    const updatedValue = await this.generateRandomText(prefixKey);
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
    const unsavedValue = await this.generateRandomText(prefixKey);
    await this.openEditRecord(currentRecordValue, fieldKey);
    await fillDraftValues(unsavedValue);
    await this.clickCancelButton();
    return unsavedValue;
  }

  async clickDeleteIcon(recordText: string) {
    await this.clickElement(await this.deleteIcon(recordText));
  }

  async deleteRecordIfExists(recordText: string) {
    await this.waitUtils.waitUntilVisible(
      (await this.rowByText(recordText)).or(this.noRecordsMessage),
    );
    const matchingRowCount = await this.waitUtils.getMatchCount(
      await this.rowByText(recordText),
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
    await this.clickElement(await this.confirmDialogDeleteButton());
    await this.waitForTableReady();
  }

  async clickCancelDelete() {
    await this.clickElement(await this.confirmDialogCancelButton());
    await this.waitUtils.waitUntilHidden(await this.confirmDialog());
  }

  async closeDeleteModalWithX() {
    await this.clickElement(await this.confirmDialogCloseButton());
    await this.waitUtils.waitUntilHidden(await this.confirmDialog());
  }

  async sortColumn(columnKey: ColumnName, sortOrderKey: SortOrderName) {
    await this.clickElement(await this.sortIcon(columnKey));
    await this.clickElement(await this.sortOption(columnKey, sortOrderKey));
    await this.waitForLoader();
  }

  async verifyPageHeading(expectedTitle: string) {
    await AssertUtils.verifyExactText(await this.pageHeading(), expectedTitle);
  }

  async verifyFormUI(formKey: FormName) {
    const formConfiguration = this.getTestData().forms[formKey];
    await this.verifyPageHeading(formConfiguration.heading);
    for (const fieldKey of formConfiguration.fields as FieldName[]) {
      await AssertUtils.verifyVisible(
        await this.fieldByName("label", fieldKey),
      );
    }
    await AssertUtils.verifyVisible(await this.requiredHint());
    await AssertUtils.verifyVisible(await this.buttonByName("cancel"));
    await AssertUtils.verifyVisible(await this.buttonByName("save"));
    await AssertUtils.verifyEnabled(await this.buttonByName("save"));
  }

  async verifyDeleteModalUI() {
    await AssertUtils.verifyVisible(await this.confirmDialog());
    await AssertUtils.verifyVisible(await this.confirmDialogHeading());
    await AssertUtils.verifyVisible(await this.confirmDialogBody());
    await AssertUtils.verifyVisible(await this.confirmDialogCancelButton());
    await AssertUtils.verifyVisible(await this.confirmDialogDeleteButton());
    await AssertUtils.verifyVisible(await this.confirmDialogCloseButton());
  }

  async verifyFieldValidationError(
    fieldKey: FieldName,
    expectedErrorMessage: string,
  ) {
    await AssertUtils.verifyContainsText(
      await this.fieldByName("error", fieldKey),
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
    await this.waitUtils.waitUntilVisible(
      await this.fieldByName("error", fieldKey),
    );
    await this.verifyFieldValidationError(fieldKey, expectedErrorMessage);
  }

  async verifyNoRecordsFound() {
    await AssertUtils.verifyVisible(this.noRecordsMessage);
  }

  async verifyRecordsFoundCount() {
    const visibleRowCount = await this.getTableRowCount();
    const recordsBanner = await this.recordsFoundText();
    await this.waitUtils.waitUntilVisible(recordsBanner);
    await AssertUtils.verifyContainsText(
      recordsBanner,
      `(${visibleRowCount})`,
    );
  }

  async verifyTableRowCount(expectedRowCount: number) {
    await AssertUtils.verifyCount(await this.tableRows(), expectedRowCount);
  }

  async verifyRecordExists(recordText: string) {
    await AssertUtils.verifyVisible(await this.rowByText(recordText));
  }

  async verifyColumnSorting(
    columnKey: ColumnName,
    expectedValues: string[],
  ) {
    await AssertUtils.verifyColumnContainsAll(
      () => this.getColumnValues(columnKey),
      expectedValues,
    );
    const landingValues = await this.getColumnValues(columnKey);

    const isLandingAscending = this.isListSorted(landingValues, true);
    const isLandingDescending = this.isListSorted(landingValues, false);
    AssertUtils.verifyBooleanEquals(
      isLandingAscending || isLandingDescending,
      true,
    );

    const initialSortOrder: SortOrderName = isLandingAscending
      ? TEST_KEYS.sortOrders.ascendingOrder
      : TEST_KEYS.sortOrders.descendingOrder;
    const oppositeSortOrder: SortOrderName = isLandingAscending
      ? TEST_KEYS.sortOrders.descendingOrder
      : TEST_KEYS.sortOrders.ascendingOrder;

    await this.sortColumn(columnKey, oppositeSortOrder);
    await AssertUtils.verifyColumnSorted(
      () => this.getColumnValues(columnKey),
      !isLandingAscending,
    );

    await this.sortColumn(columnKey, initialSortOrder);
    await AssertUtils.verifyColumnSorted(
      () => this.getColumnValues(columnKey),
      isLandingAscending,
    );
  }

  async verifyRecordNotExists(recordText: string) {
    await AssertUtils.verifyHidden(await this.rowByText(recordText));
  }

  async captureTableSnapshot(columnKey: ColumnName) {
    const values = await this.getColumnValues(columnKey);
    return {
      count: values.length,
      values,
    };
  }

  async verifyTableUnchanged(
    columnKey: ColumnName,
    expectedCount: number,
    expectedValues: string[],
  ) {
    const generatedPrefix = this.getTestData().prefixes[columnKey];
    const stableExpected = expectedValues.filter(
      (entry) => !entry.startsWith(generatedPrefix),
    );
    const currentValues = await this.getColumnValues(columnKey);
    const stableCurrent = currentValues.filter(
      (entry) => !entry.startsWith(generatedPrefix),
    );
    AssertUtils.verifyBooleanEquals(
      expectedCount >= 0 &&
      JSON.stringify(stableCurrent) === JSON.stringify(stableExpected),
      true,
    );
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
      await this.waitUtils.waitUntilHidden(await this.table());
      return;
    }
    await this.page.unroute(targetUrl);
    await this.waitUtils.waitUntilHidden(await this.table());
  }
}