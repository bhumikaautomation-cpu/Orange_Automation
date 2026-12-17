import { Page, Locator } from '@playwright/test';
import { Actions } from '../utils/Actions';
import { AssertUtils } from '../utils/AssertUtils';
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

    // Form locators
  form = this.page.locator('form');
  pageHeading = this.page.locator('h6:not(header h6)');
  fieldLabel = (label: string) => this.form.locator('label').getByText(label, { exact: true });
  requiredHint = this.form.getByText('* Required', { exact: true });
  fieldGroup = (label: string) =>
    this.form.locator('.oxd-input-group').filter({
      has: this.page.locator('label').getByText(label, { exact: true }),
    });
  inputByLabel = (label: string) => this.fieldGroup(label).locator('input');
  dropdownByLabel = (label: string) => this.fieldGroup(label).locator('[tabindex="0"]');
  errorMessageByLabel = (label: string) => this.fieldGroup(label).locator('span');
  buttonByName = (name: ButtonName) => this.page.getByRole('button', { name });

  // Table locators
  table = this.page.getByRole('table');
  tableHeaders = this.table.getByRole('columnheader');
  tableRows = this.table.getByRole('row').filter({ has: this.page.getByRole('cell') });
  rowCells = (row: Locator) => row.getByRole('cell');
  rowByText = (text: string) =>
    this.tableRows.filter({ has: this.page.getByRole('cell').getByText(text, { exact: true }) });
  rowCheckbox = (text: string) => this.rowByText(text).locator('label');
  rowCheckboxInput = (text: string) => this.rowByText(text).getByRole('checkbox');
  deleteIcon = (text: string) => this.rowByText(text).locator('button:has(i.bi-trash)');
  editIcon = (text: string) => this.rowByText(text).locator('button:has(i.bi-pencil-fill)');
  noRecordsMessage = this.page.locator('span').getByText('No Records Found', { exact: true });

  // Delete Confirmation Modal locators
  confirmDialog = this.page.getByRole('dialog');
  confirmDialogHeading = this.confirmDialog.getByText('Are you Sure?', { exact: true });
  confirmDialogBody = this.confirmDialog.getByText(
    'The selected record will be permanently deleted. Are you sure you want to continue?',
    { exact: true }
  );
  confirmDialogCloseButton = this.confirmDialog.getByRole('button', { name: '×', exact: true });
  confirmDialogCancelButton = this.confirmDialog.getByRole('button', { name: 'No, Cancel' });
  confirmDialogDeleteButton = this.confirmDialog.getByRole('button', { name: 'Yes, Delete' });

  constructor(page: Page) {
    super(page);
  }

  async waitForTableReady() {
    await this.waitUtils.waitUntilHidden(this.loadingSpinner);
    await this.waitUtils.waitUntilVisible(this.table);
  }

  async getTableRowCount() {
    await this.waitForTableReady();
    return await this.tableRows.count();
  }

  async getAllCellTextsInColumn(columnIndex = 1) {
    await this.waitForTableReady();
    const rows = await this.tableRows.all();
    const values: string[] = [];
    for (const row of rows) {
      const cells = await this.rowCells(row).allInnerTexts();
      values.push(cells[columnIndex].trim());
    }
    return values;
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

  async verifyDeleteModalUI() {
    await AssertUtils.verifyVisible(this.confirmDialog);
    await AssertUtils.verifyVisible(this.confirmDialogHeading);
    await AssertUtils.verifyVisible(this.confirmDialogBody);
    await AssertUtils.verifyVisible(this.confirmDialogCancelButton);
    await AssertUtils.verifyVisible(this.confirmDialogDeleteButton);
    await AssertUtils.verifyVisible(this.confirmDialogCloseButton);
  }

  async verifyFieldValidationError(fieldLabel: string, expectedMessage: string) {
    const errorElement = this.errorMessageByLabel(fieldLabel);
    await AssertUtils.verifyContainsText(errorElement, expectedMessage);
  }
}