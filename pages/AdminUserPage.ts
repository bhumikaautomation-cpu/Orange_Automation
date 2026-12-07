import { Page, Locator, expect } from '@playwright/test';
import { Actions } from '../utils/Actions';
import { DashboardPage } from './DashboardPage';
import { AssertUtils, SortOrder } from '../utils/AssertUtils';
import { WaitUtils } from '../utils/waitUtils';

export class AdminUsersPage extends Actions {
  dashboard = new DashboardPage(this.page);
  spinner = this.page.locator('.oxd-loading-spinner');

  fieldGroup = (label: string) =>
    this.page.locator('.oxd-input-group').filter({
      has: this.page.locator('label', { hasText: new RegExp(`^${label}$`) }),
    });
  inputField = (label: string) => this.fieldGroup(label).locator('input');
  dropdownField = (label: string) => this.fieldGroup(label).locator('.oxd-select-text');
  errorLabel = (label: string) =>
    this.fieldGroup(label).locator('.oxd-input-field-error-message');

  searchUsernameBox = this.inputField('Username');
  searchButton = this.page.getByRole('button', { name: 'Search' });
  addButton = this.page.getByRole('button', { name: 'Add' });
  saveButton = this.page.getByRole('button', { name: 'Save' });
  cancelButton = this.page.getByRole('button', { name: 'Cancel' });

  usersTable = this.page.locator('.oxd-table');
  tableHeaders = this.usersTable.locator('[role="columnheader"]');
  tableRows = this.usersTable.locator('.oxd-table-body .oxd-table-card');
  rowCells = (row: Locator) => row.locator('[role="cell"]');
  noRecordsText = this.page.locator('.orangehrm-horizontal-padding').getByText('No Records Found');

  usernameHeader = this.usersTable.locator('.oxd-table-header-cell', { hasText: 'Username' });
  sortIcon = this.usernameHeader.locator('.oxd-table-header-sort-icon');
  sortMenu = this.usersTable.locator('.oxd-table-header-sort-dropdown.--active');
  sortChoice = (order: SortOrder) => this.sortMenu.getByText(order, { exact: true });

  userRow = (username: string) =>
    this.tableRows.filter({
      has: this.page.locator('[role="cell"]', { hasText: new RegExp(`^${username}$`) }),
    });
  editIcon = (username: string) => this.userRow(username).locator('.bi-pencil-fill');
  deleteIcon = (username: string) => this.userRow(username).locator('.bi-trash');

  dropdownOptions = this.page.locator('[role="listbox"] [role="option"]');
  dropdownChoice = (text: string) => this.dropdownOptions.filter({ hasText: text }).first();
  firstEmployeeOption = this.dropdownOptions.first();

  employeeBox = this.inputField('Employee Name');
  usernameBox = this.inputField('Username');
  passwordBox = this.inputField('Password');
  confirmPasswordBox = this.inputField('Confirm Password');
  changePasswordCheckbox = this.page.locator('.oxd-checkbox-input');

  confirmDeleteButton = this.page.getByRole('button', { name: 'Yes, Delete' });
  cancelDeleteButton = this.page.getByRole('button', { name: 'No, Cancel' });

  constructor(page: Page) {
    super(page);
  }

  async waitForTableReady() {
    await WaitUtils.waitUntilHidden(this.spinner);
    const tableOrEmpty = this.tableRows.first().or(this.noRecordsText);
    await expect(tableOrEmpty).toBeVisible();
  }

  async openUsersPage() {
    if (!this.page.url().includes('/admin/viewSystemUsers')) {
      await this.dashboard.openAdminModule();
      await this.waitForTableReady();
    }
  }

  async clickAddButton() {
    await this.clickElement(this.addButton);
    await WaitUtils.waitUntilHidden(this.spinner);
  }

  async enterSearchUsername(username: string) {
    await this.typeText(this.searchUsernameBox, username);
  }

  async clickSearchButton() {
    await this.clickElement(this.searchButton);
    await this.waitForTableReady();
  }

  async selectUserRole(role: string) {
    await this.clickElement(this.dropdownField('User Role'));
    await this.clickElement(this.dropdownChoice(role));
  }

  async selectEmployeeName(letter = 'a') {
    await this.typeText(this.employeeBox, letter);
    await expect(this.firstEmployeeOption).not.toHaveText('Searching....');
    await this.clickElement(this.firstEmployeeOption);
  }

  async enterEmployeeNameText(text: string) {
    await this.typeText(this.employeeBox, text);
  }

  async selectUserStatus(status: string) {
    await this.clickElement(this.dropdownField('Status'));
    await this.clickElement(this.dropdownChoice(status));
  }

  async enterUsername(username: string) {
    await this.typeText(this.usernameBox, username);
  }

  async enterPassword(password: string) {
    await this.typeText(this.passwordBox, password);
  }

  async enterConfirmPassword(confirmPassword: string) {
    await this.typeText(this.confirmPasswordBox, confirmPassword);
  }

  async toggleChangePassword() {
    await this.clickElement(this.changePasswordCheckbox);
  }

  async clickSaveButton() {
    await this.clickElement(this.saveButton);
  }

  async saveAndReturnToList() {
    await this.clickSaveButton();
    await this.waitForTableReady();
  }

  async clickCancelButton() {
    await this.clickElement(this.cancelButton);
    await this.waitForTableReady();
  }

  async clickEditIcon(username: string) {
    await this.clickElement(this.editIcon(username));
    await WaitUtils.waitUntilHidden(this.spinner);
  }

  async clickDeleteIcon(username: string) {
    await this.clickElement(this.deleteIcon(username));
  }

  async clickConfirmDelete() {
    await this.clickElement(this.confirmDeleteButton);
    await this.waitForTableReady();
  }

  async clickCancelDelete() {
    await this.clickElement(this.cancelDeleteButton);
  }

  async clickSortIcon() {
    await this.clickElement(this.sortIcon);
  }

  async selectSortOrder(order: SortOrder) {
    await this.clickElement(this.sortChoice(order));
    await WaitUtils.waitUntilHidden(this.spinner);
  }
  createDynamicUsername(prefix = 'btest@') {
    return `${prefix}${this.generateRandomText()}`;
  }

  createDynamicPassword() {
    return `Pass@${this.generateRandomText()}`;
  }

  async createNewUser(username = this.createDynamicUsername()) {
    const { roles, statuses } = this.getTestData();
    const password = this.createDynamicPassword();

    await this.clickAddButton();
    await this.selectUserRole(roles.ess);
    await this.selectEmployeeName();
    await this.selectUserStatus(statuses.enabled);
    await this.enterUsername(username);
    await this.enterPassword(password);
    await this.enterConfirmPassword(password);
    await this.saveAndReturnToList();

    return username;
  }

  async searchByUsername(username: string) {
    await this.openUsersPage();
    await this.enterSearchUsername(username);
    await this.clickSearchButton();
  }

  async openEditForm(username: string) {
    await this.searchByUsername(username);
    await this.clickEditIcon(username);
    await expect(this.usernameBox).toHaveValue(username);
  }

  async editUserDetails(oldUsername: string) {
    const { roles, statuses } = this.getTestData();
    const newUsername = this.createDynamicUsername('btest@edit_');

    await this.openEditForm(oldUsername);
    await this.selectUserRole(roles.admin);
    await this.selectUserStatus(statuses.disabled);
    await this.enterUsername(newUsername);
    await this.saveAndReturnToList();

    return newUsername;
  }

  async deleteDisplayedUser(username: string) {
    await this.clickDeleteIcon(username);
    await this.clickConfirmDelete();
  }

  async confirmDeleteUser(username: string) {
    await this.searchByUsername(username);
    await this.deleteDisplayedUser(username);
  }

  async cancelDeleteUser(username: string) {
    await this.searchByUsername(username);
    await this.clickDeleteIcon(username);
    await this.clickCancelDelete();
  }

  async verifyFieldValidationError(fieldLabel: string, expectedMessage: string) {
    const errorElement = this.errorLabel(fieldLabel);
    await AssertUtils.verifyContainsText(errorElement, expectedMessage);
  }

  async verifyAddFieldError(fieldLabel: string, value: string, expectedMessage: string) {
    await this.clickAddButton();
    if (fieldLabel === 'Employee Name') await this.enterEmployeeNameText(value);
    if (fieldLabel === 'Username') await this.enterUsername(value);
    if (fieldLabel === 'Password') await this.enterPassword(value);
    await this.clickSaveButton();
    await this.verifyFieldValidationError(fieldLabel, expectedMessage);
    await this.clickCancelButton();
  }

  async verifyDuplicateUsernameError(existingUsername: string) {
    const { messages } = this.getTestData();
    await this.enterUsername(existingUsername);
    await this.clickSaveButton();
    await this.verifyFieldValidationError('Username', messages.duplicateUsername);
    await this.clickCancelButton();
  }

  async verifyPasswordMismatchError() {
    const { messages } = this.getTestData();
    await this.enterPassword(this.createDynamicPassword());
    await this.enterConfirmPassword(this.createDynamicPassword());
    await this.clickSaveButton();
    await this.verifyFieldValidationError('Confirm Password', messages.passwordMismatch);
    await this.clickCancelButton();
  }

  async verifyAllMandatoryFieldErrors() {
    const { requiredFields, messages } = this.getTestData();
    await this.clickAddButton();
    await this.clickSaveButton();

    for (const field of requiredFields) {
      await this.verifyFieldValidationError(field, messages.required);
    }
    await this.verifyFieldValidationError('Confirm Password', messages.passwordMismatch);
    await this.clickCancelButton();
  }

  async verifyUserExistsInTable(username: string, role: string, status: string) {
    await this.searchByUsername(username);
    const row = this.userRow(username);
    await AssertUtils.verifyVisible(row);
    await AssertUtils.verifyContainsText(row, role);
    await AssertUtils.verifyContainsText(row, status);
  }

  async verifyUserNotInTable(username: string) {
    await this.searchByUsername(username);
    await AssertUtils.verifyVisible(this.noRecordsText);
  }

  async getAllTableUsernames() {
    await AssertUtils.verifyVisible(this.tableRows.first());
    const headers = await this.tableHeaders.allInnerTexts();
    const usernameIndex = headers.findIndex((text) => text.trim().startsWith('Username'));
    const rows = await this.tableRows.all();
    const usernames: string[] = [];

    for (const row of rows) {
      const cells = await this.rowCells(row).allInnerTexts();
      usernames.push(cells[usernameIndex].trim());
    }
    return usernames;
  }

   async verifyUsernameSorting(firstUser: string, secondUser: string) {
    const defaultList = await this.getAllTableUsernames();
    expect(defaultList).toContain(firstUser);
    expect(defaultList).toContain(secondUser);

    const isAscending = defaultList.indexOf(firstUser) < defaultList.indexOf(secondUser);
    const nextOrder: SortOrder = isAscending ? 'Descending' : 'Ascending';

    await this.clickSortIcon();
    await this.selectSortOrder(nextOrder);

    const sortedList = await this.getAllTableUsernames();
    const isNowAscending = sortedList.indexOf(firstUser) < sortedList.indexOf(secondUser);
    expect(isNowAscending).toBe(!isAscending);
  }
}