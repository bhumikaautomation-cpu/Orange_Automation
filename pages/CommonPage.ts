import { Page, Locator } from '@playwright/test';
import { Actions } from '../utils/Actions';
import { AssertUtils, SortOrder } from '../utils/AssertUtils';
import { DashboardPage } from './DashboardPage';

export type ButtonName =
  | 'Search'
  | 'Add'
  | 'Save'
  | 'Cancel'
  | 'Yes, Delete'
  | 'No, Cancel'
  | 'Delete Selected';

export class CommonPage extends Actions {
  dashboard = new DashboardPage(this.page);
  loadingSpinner = this.page.locator('.oxd-loading-spinner');
  jobMenu = this.page.locator('header').getByText('Job', { exact: true });
  pageHeader = this.page.getByRole('heading', { level: 6 }).last();
  recordsFoundText = this.page.getByText(/\(\d+\) Records? Found/);
  paginationList = this.page.locator('.oxd-pagination__ul');

  formFieldGroup = (label: string) =>
    this.page.locator('.oxd-input-group').filter({
      has: this.page.locator('label').getByText(label, { exact: true }),
    });
  inputByLabel = (label: string) => this.formFieldGroup(label).locator('input');
  textareaByLabel = (label: string) => this.formFieldGroup(label).locator('textarea');
  dropdownByLabel = (label: string) => this.formFieldGroup(label).locator('.oxd-select-text');
  errorMessageByLabel = (label: string) =>
    this.formFieldGroup(label).locator('.oxd-input-field-error-message');
  buttonByName = (name: ButtonName) => this.page.getByRole('button', { name });

  table = this.page.locator('.oxd-table');
  tableHeaders = this.table.locator('[role="columnheader"]');
  tableRows = this.table.locator('.oxd-table-body .oxd-table-card');
  rowCells = (row: Locator) => row.locator('[role="cell"]');
  rowByText = (text: string) =>
    this.tableRows.filter({
      has: this.page.locator('[role="cell"]').getByText(text, { exact: true }),
    });
  rowCheckbox = (text: string) => this.rowByText(text).locator('.oxd-checkbox-input');
  rowCheckboxInput = (text: string) => this.rowByText(text).locator('input[type="checkbox"]');
  editIcon = (text: string) => this.rowByText(text).locator('.bi-pencil-fill');
  deleteIcon = (text: string) => this.rowByText(text).locator('.bi-trash');
  noRecordsMessage = this.page.locator('span').getByText('No Records Found', { exact: true });

  columnHeaderByName = (columnName: string) =>
    this.table.locator('.oxd-table-header-cell', { hasText: columnName });
  columnSortIcon = (columnName: string) =>
    this.columnHeaderByName(columnName).locator('.oxd-table-header-sort-icon');
  sortDropdownMenu = this.table.locator('.oxd-table-header-sort-dropdown.--active');
  sortOrderOption = (order: SortOrder) => this.sortDropdownMenu.getByText(order, { exact: true });

  constructor(page: Page) {
    super(page);
  }

  async verifyNavigationFromDashboard(openPageFn: () => Promise<void>, expectedUrlPart: string) {
    await this.dashboard.openDashboardPage();
    await openPageFn();
    await this.waitUtils.waitForUrlContains(expectedUrlPart);
  }

  async waitForTableReady() {
    await this.waitUtils.waitForPageLoad();
    await this.waitUtils.waitUntilHidden(this.loadingSpinner);
    await this.waitUtils.waitUntilVisible(this.table);
  }

  async openJobSubPage(urlPart: string, menuItem: Locator) {
    if (!this.page.url().includes(urlPart)) {
      if (!this.page.url().includes('/admin/')) {
        await this.dashboard.openAdminModule();
        await this.waitForTableReady();
      }
      await this.clickElement(this.jobMenu);
      await this.clickElement(menuItem);
    }
    await this.waitForTableReady();
  }

  async selectRowCheckbox(text: string) {
    await this.clickElement(this.rowCheckbox(text));
    await this.waitUtils.waitUntilChecked(this.rowCheckboxInput(text));
  }

  async clickAddButton() {
    await this.clickElement(this.buttonByName('Add'));
    await this.waitUtils.waitUntilHidden(this.loadingSpinner);
  }

  async clickSaveButton() {
    await this.clickElement(this.buttonByName('Save'));
  }

  async saveAndReturnToList() {
    await this.clickSaveButton();
    await this.waitForTableReady();
  }

  async clickCancelButton() {
    await this.clickElement(this.buttonByName('Cancel'));
    await this.waitForTableReady();
  }

  async clickConfirmDelete() {
    await this.clickElement(this.buttonByName('Yes, Delete'));
    await this.waitForTableReady();
  }

  async clickCancelDelete() {
    await this.clickElement(this.buttonByName('No, Cancel'));
  }

  async deleteRecord(text: string) {
    await this.waitForTableReady();
    if ((await this.rowByText(text).count()) > 0) {
      await this.clickElement(this.deleteIcon(text));
      await this.clickConfirmDelete();
    }
  }

  async cancelDeleteRecord(text: string) {
    await this.clickElement(this.deleteIcon(text));
    await this.clickCancelDelete();
  }

  async deleteMultipleRecords(texts: string[]) {
    for (const text of texts) {
      await this.selectRowCheckbox(text);
    }
    await this.clickElement(this.buttonByName('Delete Selected'));
    await this.clickConfirmDelete();
  }

  async verifyRecordExists(text: string, extraText?: string) {
    const row = this.rowByText(text);
    await AssertUtils.verifyVisible(row);
    if (extraText) {
      await AssertUtils.verifyContainsText(row, extraText);
    }
  }

  async verifyRecordNotExists(text: string) {
    await this.waitUtils.waitUntilHidden(this.rowByText(text));
  }

  async verifyFieldValidationError(fieldLabel: string, expectedMessage: string) {
    await AssertUtils.verifyContainsText(this.errorMessageByLabel(fieldLabel), expectedMessage);
  }

  async verifyFieldErrorAndCancel(fieldLabel: string, expectedMessage: string) {
    await this.clickSaveButton();
    await this.verifyFieldValidationError(fieldLabel, expectedMessage);
    await this.clickCancelButton();
  }

  async verifyRequiredFieldError(fieldLabel: string) {
    const { messages } = this.getTestData();
    await this.verifyFieldErrorAndCancel(fieldLabel, messages.required);
  }

  async verifyDuplicateFieldError(fieldLabel: string, existingValue: string, message: string) {
    await this.enterText(this.inputByLabel(fieldLabel), existingValue);
    await this.verifyFieldErrorAndCancel(fieldLabel, message);
  }

  async verifyPageHeader(expectedTitle: string) {
    await AssertUtils.verifyExactText(this.pageHeader, expectedTitle);
  }

  async getRecordsFoundNumber() {
    await this.waitForTableReady();
    const rawText = (await this.recordsFoundText.textContent()) || '';
    let digitsOnly = '';

    for (const char of rawText) {
      if (char >= '0' && char <= '9') {
        digitsOnly += char;
      }
    }

    return Number(digitsOnly) || 0;
  }

  async verifyRecordsFoundCount() {
    await this.waitForTableReady();
    const rowCount = await this.tableRows.count();
    const hasPagination = (await this.paginationList.count()) > 0;

    if (!hasPagination) {
      const expectedText = rowCount === 1 ? '(1) Record Found' : `(${rowCount}) Records Found`;
      await AssertUtils.verifyExactText(this.recordsFoundText, expectedText);
    } else {
      const totalRecords = await this.getRecordsFoundNumber();
      AssertUtils.verifyBooleanEquals(rowCount === 50 && totalRecords > 50, true);
    }
  }

  async verifyRecordsCountChange(initialCount: number, expectedDifference: number) {
    const expectedCount = initialCount + expectedDifference;
    const expectedText =
      expectedCount === 1 ? '(1) Record Found' : `(${expectedCount}) Records Found`;
    await AssertUtils.verifyExactText(this.recordsFoundText, expectedText);
  }

  async getAllColumnValues(columnName: string) {
    await this.waitForTableReady();
    const headers = await this.tableHeaders.allInnerTexts();
    const columnIndex = headers.findIndex((text) => text.trim().startsWith(columnName));
    if (columnIndex === -1) {
      throw new Error(`Column "${columnName}" not found in table headers`);
    }

    const rows = await this.tableRows.all();
    const values: string[] = [];
    for (const row of rows) {
      const cells = await this.rowCells(row).allInnerTexts();
      const value = cells[columnIndex]?.trim();
      if (value) values.push(value);
    }
    return values;
  }

  async verifyColumnSorting(columnName: string, firstValue: string, secondValue: string) {
    const defaultList = await this.getAllColumnValues(columnName);
    AssertUtils.verifyListContains(defaultList, firstValue);
    AssertUtils.verifyListContains(defaultList, secondValue);

    const isAscending = defaultList.indexOf(firstValue) < defaultList.indexOf(secondValue);
    const nextOrder: SortOrder = isAscending ? 'Descending' : 'Ascending';

    await this.clickElement(this.columnSortIcon(columnName));
    await this.clickElement(this.sortOrderOption(nextOrder));
    await this.waitUtils.waitUntilHidden(this.loadingSpinner);

    const sortedList = await this.getAllColumnValues(columnName);
    const isNowAscending = sortedList.indexOf(firstValue) < sortedList.indexOf(secondValue);
    AssertUtils.verifyBooleanEquals(isNowAscending, !isAscending);
  }
}