import { Page } from '@playwright/test';
import { CommonPage } from './CommonPage';
import { AssertUtils } from '../utils/AssertUtils';

export class AdminUsersPage extends CommonPage {
  searchUsernameInput = this.inputByLabel('Username');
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

  async openUsersPage() {
    if (!this.page.url().includes('/admin/viewSystemUsers')) {
      await this.dashboard.openAdminModule();
    }
    await this.waitForTableReady();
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
    const cleanOptions = optionTexts.filter((text) => text === text.trim());
    let selectedEmployee = cleanOptions[0];

    for (const text of cleanOptions) {
      if (cleanOptions.indexOf(text) === cleanOptions.lastIndexOf(text)) {
        selectedEmployee = text;
        break;
      }
    }

    await this.clickElement(this.employeeOptionByName(selectedEmployee));
    await this.waitUtils.waitForInputValue(this.employeeNameInput, selectedEmployee);
    await this.waitUtils.waitUntilHidden(this.errorMessageByLabel('Employee Name'));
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

  async clickEditIcon(username: string) {
    await this.clickElement(this.editIcon(username));
    await this.waitUtils.waitUntilHidden(this.loadingSpinner);
  }

  createDynamicUsername(prefix = 'btest@') {
    return `${prefix}${this.generateRandomText()}`;
  }

  createDynamicPassword() {
    return `Pass@${this.generateRandomText()}`;
  }

  createPasswordWithSpaces() {
    return `Pass@ ${this.generateRandomText()}`;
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
    await this.deleteRecord(username);
  }

  async cancelDeleteUser(username: string) {
    await this.searchByUsername(username);
    await this.cancelDeleteRecord(username);
  }

  async verifyDuplicateUsernameError(existingUsername: string) {
    const { messages } = this.getTestData();
    await this.verifyDuplicateFieldError('Username', existingUsername, messages.duplicateUsername);
  }

  async verifyPasswordMismatchError() {
    const { messages } = this.getTestData();
    await this.enterPassword(this.createDynamicPassword());
    await this.enterConfirmPassword(this.createDynamicPassword());
    await this.verifyFieldErrorAndCancel('Confirm Password', messages.passwordMismatch);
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
    await this.verifyRecordExists(username, role);
    await this.verifyRecordExists(username, status);
  }

  async verifyUserNotInTable(username: string) {
    await this.searchByUsername(username);
    await AssertUtils.verifyVisible(this.noRecordsMessage);
  }

  async verifyUsernameSorting(firstUser: string, secondUser: string) {
    await this.verifyColumnSorting('Username', firstUser, secondUser);
  }
}