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

  formFieldGroup = (label: string) =>
    this.page.locator('.oxd-input-group').filter({
      has: this.page.locator('label').getByText(label, { exact: true }),
    });
  inputByLabel = (label: string) => this.formFieldGroup(label).locator('input');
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

  constructor(page: Page) {
    super(page);
  }

  async waitForTableReady() {
    await this.waitUtils.waitUntilHidden(this.loadingSpinner);
    await this.waitUtils.waitUntilVisible(this.table);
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

  async verifyFieldValidationError(fieldLabel: string, expectedMessage: string) {
    const errorElement = this.errorMessageByLabel(fieldLabel);
    await AssertUtils.verifyContainsText(errorElement, expectedMessage);
  }
}