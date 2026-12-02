import { Page, expect } from '@playwright/test';
import { PlaywrightActions } from '../utils/Actions';
import { AssertUtils, SortDirection } from '../utils/AssertUtils';
import { WaitUtils } from '../utils/waitUtils';

export interface UserPayload {
  role: string;
  employeePrefix: string;
  rawEmployee: string;
  status: string;
  username: string;
  enableChangePassword: boolean;
  password: string;
  confirmPassword: string;
}

export interface CreatedUser {
  role: string;
  status: string;
  username: string;
  password: string;
}

export class AdminUserPage extends PlaywrightActions {
  loader = this.page.locator('.oxd-loading-spinner');
  adminLink = this.page.getByRole('navigation').getByRole('link', { name: 'Admin', exact: true });

  fieldContainer = (labelText: string) =>
    this.page.locator('.oxd-input-group').filter({
      has: this.page.locator('label', { hasText: new RegExp(`^${labelText}$`) }),
    });
  dropdownByLabel = (labelText: string) => this.fieldContainer(labelText).locator('.oxd-select-text');
  inputByLabel = (labelText: string) => this.fieldContainer(labelText).locator('input');
  fieldError = (labelText: string) => this.fieldContainer(labelText).locator('.oxd-input-field-error-message');

  searchUsernameInput = this.inputByLabel('Username');
  searchBtn = this.page.getByRole('button', { name: 'Search' });
  resetBtn = this.page.getByRole('button', { name: 'Reset' });

  addBtn = this.page.getByRole('button', { name: 'Add' });
  usersTable = this.page.locator('.oxd-table');
  tableBody = this.usersTable.locator('.oxd-table-body');
  tableCards = this.tableBody.locator('.oxd-table-card');
  noRecordsLabel = this.page.locator('.orangehrm-horizontal-padding').getByText('No Records Found');
  sortBtn = this.usersTable.locator('.oxd-table-header-cell', { hasText: 'Username' }).locator('.oxd-table-header-sort-icon');
  sortDropdown = this.usersTable.locator('.oxd-table-header-sort-dropdown.--active');
  sortOption = (direction: SortDirection) => this.sortDropdown.getByText(direction, { exact: true });

  userRow = (username: string) =>
    this.tableCards.filter({
      has: this.page.locator('[role="cell"]', { hasText: new RegExp(`^${username}$`) }),
    });
  editRowBtn = (username: string) => this.userRow(username).locator('.bi-pencil-fill');
  deleteRowBtn = (username: string) => this.userRow(username).locator('.bi-trash');

  formRoleDropdown = this.dropdownByLabel('User Role');
  employeeInput = this.inputByLabel('Employee Name');
  autocompleteOptions = this.page.locator('[role="listbox"] [role="option"]');
  formStatusDropdown = this.dropdownByLabel('Status');
  usernameInput = this.inputByLabel('Username');
  changePasswordCheckbox = this.page.locator('.oxd-checkbox-input');
  passwordInput = this.inputByLabel('Password');
  confirmInput = this.inputByLabel('Confirm Password');
  saveBtn = this.page.getByRole('button', { name: 'Save' });
  cancelBtn = this.page.getByRole('button', { name: 'Cancel' });

  toastSuccess = this.page.locator('.oxd-toast--success');
  confirmDeleteBtn = this.page.getByRole('dialog').getByRole('button', { name: 'Yes, Delete' });
  cancelDeleteBtn = this.page.getByRole('dialog').getByRole('button', { name: 'No, Cancel' });
  errorLabels = this.page.locator('.oxd-input-field-error-message');

  constructor(page: Page) {
    super(page);
  }

  private async waitForTableLoaded(requireRows = false) {
    await WaitUtils.waitForHidden(this.loader);
    await WaitUtils.waitForVisible(this.usersTable);
    await expect(requireRows ? this.tableCards.first() : this.tableCards.first().or(this.noRecordsLabel)).toBeVisible();
  }

  private async submitAndVerifyToast() {
    await this.clickOnElement(this.saveBtn);
    await AssertUtils.visible(this.toastSuccess);
    await this.waitForTableLoaded(true);
  }

  async navigate() {
    await this.runWhen(!this.page.url().includes('/admin/viewSystemUsers'), () =>
      this.clickOnElement(this.adminLink)
    );
    await this.waitForTableLoaded();
  }

  async ensureOnListPage() {
    await WaitUtils.waitForHidden(this.loader);
    await this.runWhen(!this.page.url().includes('/admin/viewSystemUsers') || !(await this.addBtn.isVisible()), () =>
      this.navigate()
    );
  }

  async getColumnTexts(headerName: string): Promise<string[]> {
    const headers = await this.usersTable.locator('[role="columnheader"]').allInnerTexts();
    const colIndex = headers.findIndex((text) => text.trim().startsWith(headerName));
    await WaitUtils.waitForVisible(this.tableCards.first());
    return await this.tableCards.evaluateAll(
      (cards, idx) =>
        cards
          .map((card) => card.querySelectorAll('[role="cell"]')[idx]?.textContent?.trim() ?? '')
          .filter(Boolean),
      colIndex
    );
  }

  async getExistingUsername(): Promise<string> {
    await this.ensureOnListPage();
    return (await this.getColumnTexts('Username'))[0] ?? 'Admin';
  }

  async selectDropdown(dropdown: ReturnType<typeof this.dropdownByLabel>, optionText: string) {
    await this.clickOnElement(dropdown);
    const option = this.page.locator('[role="listbox"] [role="option"]', { hasText: optionText }).first();
    await WaitUtils.waitForDropdownVisible(option);
    await this.clickOnElement(option);
  }

  async selectEmployee(prefix = 'a') {
    await this.enterText(this.employeeInput, prefix);
    await expect(this.autocompleteOptions.first()).not.toHaveText('Searching....');
    await WaitUtils.waitForDropdownVisible(this.autocompleteOptions.first());
    await this.clickOnElement(this.autocompleteOptions.first());
  }

  async fillForm(data: Partial<UserPayload>) {
    const steps: { enabled: boolean; run: () => Promise<void> }[] = [
      { enabled: Boolean(data.role), run: () => this.selectDropdown(this.formRoleDropdown, data.role!) },
      { enabled: Boolean(data.employeePrefix), run: () => this.selectEmployee(data.employeePrefix) },
      { enabled: Boolean(data.rawEmployee), run: () => this.enterText(this.employeeInput, data.rawEmployee!) },
      { enabled: Boolean(data.status), run: () => this.selectDropdown(this.formStatusDropdown, data.status!) },
      { enabled: Boolean(data.username), run: () => this.enterText(this.usernameInput, data.username!) },
      { enabled: Boolean(data.enableChangePassword), run: () => this.clickOnElement(this.changePasswordCheckbox) },
      { enabled: Boolean(data.password), run: () => this.enterText(this.passwordInput, data.password!) },
      { enabled: Boolean(data.confirmPassword), run: () => this.enterText(this.confirmInput, data.confirmPassword!) },
    ];
    for (const step of steps) {
      await this.runWhen(step.enabled, step.run);
    }
  }

  async openAddForm() {
    await this.ensureOnListPage();
    await this.clickOnElement(this.addBtn);
    await WaitUtils.waitForHidden(this.loader);
    await AssertUtils.visible(this.saveBtn);
  }

  async openEditForm(username: string) {
    await this.searchUser(username);
    await this.clickOnElement(this.editRowBtn(username));
    await WaitUtils.waitForHidden(this.loader);
    await AssertUtils.visible(this.saveBtn);
    await expect(this.usernameInput).toHaveValue(username);
  }
  async addUser(customData?: Partial<UserPayload>): Promise<CreatedUser> {
    const userData = this.getUserData();
    const role = customData?.role ?? userData.roles.ess;
    const status = customData?.status ?? userData.statuses.enabled;
    const username = customData?.username ?? `test_add_${PlaywrightActions.generateRandomString()}`;
    const password = customData?.password ?? `Test@${PlaywrightActions.generateRandomString()}`;

    await this.openAddForm();
    await this.fillForm({
      role,
      employeePrefix: customData?.employeePrefix ?? 'a',
      status,
      username,
      password,
      confirmPassword: password,
    });
    await this.submitAndVerifyToast();
    return { role, status, username, password };
  }

  async searchUser(username: string) {
    await this.ensureOnListPage();
    await this.clickOnElement(this.resetBtn);
    await WaitUtils.waitForHidden(this.loader);
    await this.enterText(this.searchUsernameInput, username);
    await this.clickOnElement(this.searchBtn);
    await this.waitForTableLoaded();
  }

  async editUser(existingUser: CreatedUser): Promise<CreatedUser> {
    const userData = this.getUserData();
    const oppositeRole: Record<string, string> = {
      [userData.roles.admin]: userData.roles.ess,
      [userData.roles.ess]: userData.roles.admin,
    };
    const oppositeStatus: Record<string, string> = {
      [userData.statuses.enabled]: userData.statuses.disabled,
      [userData.statuses.disabled]: userData.statuses.enabled,
    };

    const newRole = oppositeRole[existingUser.role] ?? userData.roles.admin;
    const newStatus = oppositeStatus[existingUser.status] ?? userData.statuses.disabled;
    const newUsername = `test_edit_${PlaywrightActions.generateRandomString()}`;

    await this.openEditForm(existingUser.username);
    await this.fillForm({ role: newRole, status: newStatus, username: newUsername });
    await this.submitAndVerifyToast();
    return { ...existingUser, role: newRole, status: newStatus, username: newUsername };
  }

  async deleteUser(username: string, confirmDelete = true) {
    await this.searchUser(username);
    await this.clickOnElement(this.deleteRowBtn(username));
    const deleteHandlers: Record<string, () => Promise<void>> = {
      true: async () => {
        await this.clickOnElement(this.confirmDeleteBtn);
        await AssertUtils.visible(this.toastSuccess);
        await WaitUtils.waitForHidden(this.loader);
      },
      false: () => this.clickOnElement(this.cancelDeleteBtn),
    };
    await deleteHandlers[String(confirmDelete)]();
  }

  async withTempUser(runTest: (user: CreatedUser) => Promise<void>) {
    const user = await this.addUser();
    try {
      await runTest(user);
    } finally {
      await this.runWhen(!this.page.isClosed(), () => this.deleteUser(user.username, true));
    }
  }

  async verifyUserInList(username: string, expectedRole?: string, expectedStatus?: string) {
    await this.searchUser(username);
    const userRow = this.userRow(username);
    await AssertUtils.visible(userRow);
    await this.runWhen(Boolean(expectedRole), () => AssertUtils.containsText(userRow, expectedRole!));
    await this.runWhen(Boolean(expectedStatus), () => AssertUtils.containsText(userRow, expectedStatus!));
  }

  async verifyUserNotInList(username: string) {
    await this.searchUser(username);
    await AssertUtils.visible(this.noRecordsLabel);
  }

  async validateMandatoryFields() {
    const validationData = this.getUserData();
    const customMessages: Record<string, string> = {
      'Confirm Password': validationData.validationMessages.confirmPasswordRequired,
    };
    await this.openAddForm();
    await this.passwordInput.fill('a');
    await this.passwordInput.fill('');
    await this.confirmInput.fill('a');
    await this.confirmInput.fill('');
    await this.confirmInput.blur();
    await this.clickOnElement(this.saveBtn);
    await AssertUtils.count(this.errorLabels, validationData.mandatoryFieldLabels.length);
    for (const fieldLabel of validationData.mandatoryFieldLabels) {
      await AssertUtils.containsText(
        this.fieldError(fieldLabel),
        customMessages[fieldLabel] ?? validationData.validationMessages.required
      );
    }
  }

  async validateInvalidInputs(existingUsername?: string) {
    const targetUsername = existingUsername ?? (await this.getExistingUsername());
    const validationData = this.getUserData();
    const random = PlaywrightActions.generateRandomString();
    await this.openAddForm();
    const invalidScenarios: { payload: Partial<UserPayload>; checks: { label: string; message: string }[] }[] = [
      {
        payload: {
          rawEmployee: `invalid_${random}`,
          username: 'usr',
          password: 'pass1',
          confirmPassword: `Test@${random}`,
        },
        checks: [
          { label: 'Employee Name', message: validationData.validationMessages.invalidEmployee },
          { label: 'Username', message: validationData.validationMessages.minUsername },
          { label: 'Password', message: validationData.validationMessages.minPassword },
          { label: 'Confirm Password', message: validationData.validationMessages.passwordMismatch },
        ],
      },
      {
        payload: { password: `TEST@${random.toUpperCase()}` },
        checks: [{ label: 'Password', message: validationData.validationMessages.missingLowercasePassword }],
      },
      {
        payload: { password: `Test@${random.replace(/\d/g, 'a')}` },
        checks: [{ label: 'Password', message: validationData.validationMessages.missingNumberPassword }],
      },
      {
        payload: { username: targetUsername },
        checks: [{ label: 'Username', message: validationData.validationMessages.duplicateUsername }],
      },
    ];
    for (const scenario of invalidScenarios) {
      await this.fillForm(scenario.payload);
      await this.clickOnElement(this.saveBtn);
      for (const check of scenario.checks) {
        await AssertUtils.containsText(this.fieldError(check.label), check.message);
      }
    }
  }

  async validateDuplicateEditAndMismatch(existingUser: CreatedUser, duplicateUsername = 'Admin') {
    const validationData = this.getUserData();
    await this.openEditForm(existingUser.username);
    await this.fillForm({
      username: duplicateUsername,
      enableChangePassword: true,
      password: existingUser.password,
      confirmPassword: `Test@${PlaywrightActions.generateRandomString()}`,
    });
    await this.clickOnElement(this.saveBtn);
    await AssertUtils.containsText(this.fieldError('Username'), validationData.validationMessages.duplicateUsername);
    await AssertUtils.containsText(this.fieldError('Confirm Password'), validationData.validationMessages.passwordMismatch);
    await this.clickOnElement(this.cancelBtn);
    await this.waitForTableLoaded();
  }

  private async applySort(sortOrder: SortDirection): Promise<string[]> {
    await this.clickOnElement(this.sortBtn);
    await WaitUtils.waitForDropdownVisible(this.sortDropdown);
    await this.clickOnElement(this.sortOption(sortOrder));
    await WaitUtils.waitForHidden(this.loader);
    return await this.getColumnTexts('Username');
  }

  async verifyUsernameSorting(directions: SortDirection[] = ['Ascending', 'Descending']) {
    const random = PlaywrightActions.generateRandomString();
    const seededUsernames = [`_123alpha_${random}`, `99_beta_${random}`];
    try {
      for (const username of seededUsernames) {
        await this.addUser({ username });
      }
      for (const sortOrder of directions) {
        await this.ensureOnListPage();
        const currentUsernames = await this.getColumnTexts('Username');
        const oppositeOrder: Record<SortDirection, SortDirection> = {
          Ascending: 'Descending',
          Descending: 'Ascending',
        };
        await this.runWhen(AssertUtils.isSorted(currentUsernames, sortOrder), async () => {
          await this.applySort(oppositeOrder[sortOrder]);
        });
        const sortedUsernames = await this.applySort(sortOrder);
        AssertUtils.verifySorted(sortedUsernames, sortOrder);
      }
    } finally {
      await this.runWhen(!this.page.isClosed(), async () => {
        for (const username of seededUsernames) {
          await this.deleteUser(username, true);
        }
      });
    }
  }
}