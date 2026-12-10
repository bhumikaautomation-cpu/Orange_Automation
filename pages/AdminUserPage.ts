import { Page, Locator } from '@playwright/test';
import { Actions } from '../utils/Actions';
import { AssertUtils, SortOrder } from '../utils/AssertUtils';

type ButtonName = 'Search' | 'Add' | 'Save' | 'Cancel' | 'Yes, Delete' | 'No, Cancel';

export class AdminUsersPage extends Actions {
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

  searchUsernameInput = this.inputByLabel('Username');

  usersTable = this.page.locator('.oxd-table');
  tableHeaders = this.usersTable.locator('[role="columnheader"]');
  tableRows = this.usersTable.locator('.oxd-table-body .oxd-table-card');
  rowCells = (row: Locator) => row.locator('[role="cell"]');
  noRecordsMessage = this.page.locator('span').getByText('No Records Found', { exact: true });

  usernameColumnHeader = this.usersTable.locator('.oxd-table-header-cell', { hasText: 'Username' });
  usernameSortIcon = this.usernameColumnHeader.locator('.oxd-table-header-sort-icon');
  sortDropdownMenu = this.usersTable.locator('.oxd-table-header-sort-dropdown.--active');
  sortOrderOption = (order: SortOrder) => this.sortDropdownMenu.getByText(order, { exact: true });

  userRowByUsername = (username: string) =>
    this.tableRows.filter({
      has: this.page.locator('[role="cell"]').getByText(username, { exact: true }),
    });
  editUserIcon = (username: string) => this.userRowByUsername(username).locator('.bi-pencil-fill');
  deleteUserIcon = (username: string) => this.userRowByUsername(username).locator('.bi-trash');

  userRoleDropdownOption = (role: string) =>
    this.page.getByRole('option', { name: role, exact: true });
  userStatusDropdownOption = (status: string) =>
    this.page.getByRole('option', { name: status, exact: true });
  employeeDropdownOptions = this.page
    .getByRole('option')
    .filter({ hasNotText: /Searching|No Records Found/ });
  employeeOptionByName = (employeeName: string) =>
    this.page.getByRole('option', { name: employeeName, exact: true });

  employeeNameInput = this.inputByLabel('Employee Name');
  usernameInput = this.inputByLabel('Username');
  passwordInput = this.inputByLabel('Password');
  confirmPasswordInput = this.inputByLabel('Confirm Password');
  changePasswordCheckbox = this.page.locator('.oxd-checkbox-input');

  constructor(page: Page) {
    super(page);
  }

  async waitForTableReady() {
    await this.waitUtils.waitUntilHidden(this.loadingSpinner);
    await this.waitUtils.waitUntilVisible(this.usersTable);
  }

  async openUsersPage() {
    if (!this.page.url().includes('/admin/viewSystemUsers')) {
      const { loginUrl } = this.getTestData();
      const usersUrl = loginUrl.replace('/auth/login', '/admin/viewSystemUsers');
      await this.openUrl(usersUrl);
      await this.waitForTableReady();
    }
  }

  async clickAddButton() {
    await this.clickElement(this.buttonByName('Add'));
    await this.waitUtils.waitUntilHidden(this.loadingSpinner);
  }

  async enterSearchUsername(username: string) {
    await this.enterText(this.searchUsernameInput, username);
  }

  async clickSearchButton() {
    await this.clickElement(this.buttonByName('Search'));
    await this.waitForTableReady();
  }

  async selectUserRole(role: string) {
    await this.clickElement(this.dropdownByLabel('User Role'));
    await this.clickElement(this.userRoleDropdownOption(role));
  }

  async selectEmployeeName(searchLetter = 'e') {
    await this.enterText(this.employeeNameInput, searchLetter);
    await this.waitUtils.waitForNonEmptyList(this.employeeDropdownOptions);

    const optionTexts = await this.employeeDropdownOptions.allTextContents();
    let selectedEmployee = optionTexts[0].trim();

    for (const text of optionTexts) {
      const cleanText = text.trim();
      if (optionTexts.indexOf(text) === optionTexts.lastIndexOf(text)) {
        selectedEmployee = cleanText;
        break;
      }
    }

    const matchingOption = this.employeeOptionByName(selectedEmployee);
    await this.clickElement(matchingOption);
    await this.waitUtils.waitForInputValue(this.employeeNameInput, selectedEmployee);
  }

  async enterEmployeeNameText(text: string) {
    await this.enterText(this.employeeNameInput, text);
  }

  async selectUserStatus(status: string) {
    await this.clickElement(this.dropdownByLabel('Status'));
    await this.clickElement(this.userStatusDropdownOption(status));
  }

  async enterUsername(username: string) {
    await this.enterText(this.usernameInput, username);
  }

  async enterPassword(password: string) {
    await this.enterText(this.passwordInput, password);
  }

  async enterConfirmPassword(confirmPassword: string) {
    await this.enterText(this.confirmPasswordInput, confirmPassword);
  }

  async toggleChangePassword() {
    await this.clickElement(this.changePasswordCheckbox);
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

  async clickEditIcon(username: string) {
    await this.clickElement(this.editUserIcon(username));
    await this.waitUtils.waitUntilHidden(this.loadingSpinner);
  }

  async clickDeleteIcon(username: string) {
    await this.clickElement(this.deleteUserIcon(username));
  }

  async clickConfirmDelete() {
    await this.clickElement(this.buttonByName('Yes, Delete'));
    await this.waitForTableReady();
  }

  async clickCancelDelete() {
    await this.clickElement(this.buttonByName('No, Cancel'));
  }

  async clickSortIcon() {
    await this.clickElement(this.usernameSortIcon);
  }

  async selectSortOrder(order: SortOrder) {
    await this.clickElement(this.sortOrderOption(order));
    await this.waitUtils.waitUntilHidden(this.loadingSpinner);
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
    await this.waitUtils.waitForInputValue(this.usernameInput, username);
  }

  async editUserDetails(oldUsername: string) {
    const { roles, statuses } = this.getTestData();
    const newUsername = this.createDynamicUsername();

    await this.openEditForm(oldUsername);
    await this.selectUserRole(roles.admin);
    await this.selectUserStatus(statuses.disabled);
    await this.enterUsername(newUsername);
    await this.saveAndReturnToList();

    return newUsername;
  }

    async cancelEditUser(oldUsername: string) {
    const unsavedUsername = this.createDynamicUsername();
    await this.openEditForm(oldUsername);
    await this.enterUsername(unsavedUsername);
    await this.clickCancelButton();
    return unsavedUsername;
  }

  async confirmDeleteUser(username: string) {
    await this.searchByUsername(username);
    await this.clickDeleteIcon(username);
    await this.clickConfirmDelete();
  }

  async cancelDeleteUser(username: string) {
    await this.searchByUsername(username);
    await this.clickDeleteIcon(username);
    await this.clickCancelDelete();
  }

  async verifyFieldValidationError(fieldLabel: string, expectedMessage: string) {
    const errorElement = this.errorMessageByLabel(fieldLabel);
    await AssertUtils.verifyContainsText(errorElement, expectedMessage);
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
    const row = this.userRowByUsername(username);
    await AssertUtils.verifyVisible(row);
    await AssertUtils.verifyContainsText(row, role);
    await AssertUtils.verifyContainsText(row, status);
  }

  async verifyUserNotInTable(username: string) {
    await this.searchByUsername(username);
    await AssertUtils.verifyVisible(this.noRecordsMessage);
  }

  async getAllTableUsernames() {
    await this.waitForTableReady();
    const headers = await this.tableHeaders.allInnerTexts();
    const usernameIndex = headers.findIndex((text) => text.trim().startsWith('Username'));
    if (usernameIndex === -1) {
      throw new Error('Column "Username" not found in table headers');
    }

    const rows = await this.tableRows.all();
    const usernames: string[] = [];
    for (const row of rows) {
      const cells = await this.rowCells(row).allInnerTexts();
      const value = cells[usernameIndex]?.trim();
      if (value) usernames.push(value);
    }
    return usernames;
  }

  async verifyUsernameSorting(firstUser: string, secondUser: string) {
    const defaultList = await this.getAllTableUsernames();
    AssertUtils.verifyListContains(defaultList, firstUser);
    AssertUtils.verifyListContains(defaultList, secondUser);

    const isAscending = defaultList.indexOf(firstUser) < defaultList.indexOf(secondUser);
    const nextOrder: SortOrder = isAscending ? 'Descending' : 'Ascending';

    await this.clickSortIcon();
    await this.selectSortOrder(nextOrder);

    const sortedList = await this.getAllTableUsernames();
    const isNowAscending = sortedList.indexOf(firstUser) < sortedList.indexOf(secondUser);
    AssertUtils.verifyBooleanEquals(isNowAscending, !isAscending);
  }
}