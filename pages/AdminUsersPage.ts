import { CommonPage, TEST_KEYS } from "./CommonPage";
import { AssertUtils } from "../utils/AssertUtils";

export class AdminUsersPage extends CommonPage {
  async openUsersPage() {
    await this.openPageByUrl(TEST_KEYS.pages.usersPage);
    await this.resetSearchFiltersIfChanged();
  }

  async resetSearchFiltersIfChanged() {
    const { inputs } = this.getTestData();
    const usernameValue = await (
      await this.fieldByName(
        TEST_KEYS.controlTypes.inputControl,
        TEST_KEYS.fields.usernameField,
      )
    ).inputValue();
    const roleText = await (
      await this.fieldByName(
        TEST_KEYS.controlTypes.dropdownControl,
        TEST_KEYS.fields.userRoleField,
      )
    ).innerText();
    const statusText = await (
      await this.fieldByName(
        TEST_KEYS.controlTypes.dropdownControl,
        TEST_KEYS.fields.statusField,
      )
    ).innerText();
    if (
      usernameValue !== inputs.blank ||
      !roleText.includes(inputs.dropdownDefault) ||
      !statusText.includes(inputs.dropdownDefault)
    ) {
      await this.clickResetButton();
    }
  }

  async submitUsernameSearch(username: string) {
    await this.enterField(TEST_KEYS.fields.usernameField, username);
    await this.clickSearchButton();
  }

  async searchByUsername(username: string) {
    await this.openUsersPage();
    await this.submitUsernameSearch(username);
  }

  async searchSharedUserGroup() {
    const { inputs, userDetails } = this.getTestData();
    await this.searchWithFilters(
      inputs.blank,
      userDetails.created.role,
      userDetails.created.status,
    );
    await this.sortColumn(
      TEST_KEYS.columns.usernameColumn,
      TEST_KEYS.sortOrders.ascendingOrder,
    );
  }

  async searchWithFilters(username: string, role?: string, status?: string) {
    await this.openUsersPage();
    if (role) {
      await this.selectDropdown(TEST_KEYS.fields.userRoleField, role);
    }
    if (status) {
      await this.selectDropdown(TEST_KEYS.fields.statusField, status);
    }
    await this.submitUsernameSearch(username);
  }

  async fillUserForm(role: string, status: string, username: string) {
    await this.selectDropdown(TEST_KEYS.fields.userRoleField, role);
    await this.selectDropdown(TEST_KEYS.fields.statusField, status);
    await this.enterField(TEST_KEYS.fields.usernameField, username);
  }

  async createExactLengthUsername(length: number, startText: string) {
    return await this.createTextWithLength(startText, length);
  }

  async createUser(username?: string) {
    const { userDetails } = this.getTestData();
    const resolvedUsername =
      username ??
      (await this.generateRandomText(TEST_KEYS.prefixes.usernamePrefix));
    const generatedPassword = await this.generateRandomText(
      TEST_KEYS.prefixes.passwordPrefix,
    );

    await this.openUsersPage();
    await this.clickAddButton();
    await this.selectEmployeeName();
    await this.fillUserForm(
      userDetails.created.role,
      userDetails.created.status,
      resolvedUsername,
    );
    await this.enterField(TEST_KEYS.fields.passwordField, generatedPassword);
    await this.enterField(
      TEST_KEYS.fields.confirmPasswordField,
      generatedPassword,
    );
    await this.saveAndReturnToList();

    return resolvedUsername;
  }

  async cancelAddUser() {
    const { userDetails } = this.getTestData();
    await this.openUsersPage();
    return await this.cancelAddRecord(
      TEST_KEYS.fields.usernameField,
      (draftUsername) =>
        this.fillUserForm(
          userDetails.created.role,
          userDetails.created.status,
          draftUsername,
        ),
    );
  }

  async openEditUserForm(username: string) {
    await this.searchByUsername(username);
    await this.openEditRecord(username, TEST_KEYS.fields.usernameField);
  }

  async editUser(oldUsername: string) {
    const { userDetails } = this.getTestData();
    await this.searchByUsername(oldUsername);
    return await this.editRecord(
      oldUsername,
      TEST_KEYS.fields.usernameField,
      TEST_KEYS.fields.usernameField,
      (newUsername) =>
        this.fillUserForm(
          userDetails.edited.role,
          userDetails.edited.status,
          newUsername,
        ),
    );
  }

  async cancelEditUser(oldUsername: string) {
    const { userDetails } = this.getTestData();
    await this.searchByUsername(oldUsername);
    return await this.cancelEditRecord(
      oldUsername,
      TEST_KEYS.fields.usernameField,
      TEST_KEYS.fields.usernameField,
      (draftUsername) =>
        this.fillUserForm(
          userDetails.edited.role,
          userDetails.edited.status,
          draftUsername,
        ),
    );
  }

  async openDeleteUserModal(username: string) {
    await this.searchByUsername(username);
    await this.clickDeleteIcon(username);
  }

  async deleteUser(username: string) {
    await this.searchByUsername(username);
    await this.deleteRecordIfExists(username);
  }

  async cancelDeleteUser(username: string) {
    await this.searchByUsername(username);
    await this.cancelDeleteRecord(username);
  }

  async deleteMultipleUsers(usernames: string[]) {
    await this.searchSharedUserGroup();
    await this.deleteMultipleRecords(usernames);
  }

  async cancelDeleteMultipleUsers(usernames: string[]) {
    await this.searchSharedUserGroup();
    await this.cancelDeleteMultipleRecords(usernames);
  }

  async verifyUsernameSorting(usernames: string[]) {
    const testData = this.getTestData();
    const usersResponse = this.waitUtils.waitForApiResponse(
      testData.api.users,
    );
    await this.openPath(testData.pages.users.path);
    await usersResponse;
    await this.verifyColumnSorting(
      TEST_KEYS.columns.usernameColumn,
      usernames,
    );
  }

  async verifyAllMandatoryFieldErrors() {
    const { inputs, requiredFields, messages } = this.getTestData();
    await this.clickAddButton();
    await this.enterField(TEST_KEYS.fields.passwordField, inputs.blank);
    await this.clickSaveButton();

    for (const field of requiredFields) {
      await this.verifyFieldValidationError(field, messages.required);
    }
    await this.verifyFieldValidationError(
      TEST_KEYS.fields.confirmPasswordField,
      messages.passwordMismatch,
    );
  }

  async verifyUserRowDetails(
    username: string,
    details: { role: string; status: string },
  ) {
    const row = await this.rowByText(username);
    await this.verifyRecordExists(username);
    await AssertUtils.verifyContainsText(row, details.role);
    await AssertUtils.verifyContainsText(row, details.status);
  }

  async verifyUserExistsInTable(
    username: string,
    details: { role: string; status: string },
  ) {
    await this.searchByUsername(username);
    await this.verifyUserRowDetails(username, details);
  }

  async verifyUserNotInTable(username: string) {
    await this.searchByUsername(username);
    await this.verifyNoRecordsFound();
  }

  async verifySearchFiltersCleared() {
    const { inputs } = this.getTestData();
    await this.waitUtils.waitForInputValue(
      await this.fieldByName(
        TEST_KEYS.controlTypes.inputControl,
        TEST_KEYS.fields.usernameField,
      ),
      inputs.blank,
    );
    await AssertUtils.verifyContainsText(
      await this.fieldByName(
        TEST_KEYS.controlTypes.dropdownControl,
        TEST_KEYS.fields.userRoleField,
      ),
      inputs.dropdownDefault,
    );
    await AssertUtils.verifyContainsText(
      await this.fieldByName(
        TEST_KEYS.controlTypes.dropdownControl,
        TEST_KEYS.fields.statusField,
      ),
      inputs.dropdownDefault,
    );
  }
  async editUserPassword(username: string, newPassword: string) {
    await this.openEditUserForm(username);
    await this.toggleField(TEST_KEYS.fields.changePasswordCheckbox);
    await this.enterField(TEST_KEYS.fields.passwordField, newPassword);
    await this.enterField(TEST_KEYS.fields.confirmPasswordField, newPassword);
    await this.saveAndReturnToList();
  }

  async searchByEmployeeName(employeeName: string) {
    await this.openUsersPage();
    await this.selectEmployeeName(employeeName);
    await this.clickSearchButton();
  }

  async verifyPasswordFieldsVisible() {
    await AssertUtils.verifyVisible(
      await this.fieldByName(
        TEST_KEYS.controlTypes.inputControl,
        TEST_KEYS.fields.passwordField,
      ),
    );
    await AssertUtils.verifyVisible(
      await this.fieldByName(
        TEST_KEYS.controlTypes.inputControl,
        TEST_KEYS.fields.confirmPasswordField,
      ),
    );
  }

  async verifyPasswordFieldsHidden() {
    await this.waitUtils.waitUntilHidden(
      await this.fieldByName(
        TEST_KEYS.controlTypes.inputControl,
        TEST_KEYS.fields.passwordField,
      ),
    );
    await this.waitUtils.waitUntilHidden(
      await this.fieldByName(
        TEST_KEYS.controlTypes.inputControl,
        TEST_KEYS.fields.confirmPasswordField,
      ),
    );
  }

  async toggleSelectAllRows() {
    await this.clickElement(await this.headerCheckbox());
  }

  async verifyUserWithPasswordLength(targetLength: number) {
    const testData = this.getTestData();
    const generatedUsername = await this.generateRandomText(
      TEST_KEYS.prefixes.usernamePrefix,
    );
    const exactPassword = await this.createTextWithLength(
      `${testData.prefixes.password}${testData.inputs.passwordNumberSuffix}`,
      targetLength,
    );
    const createdUser = await this.createUserRecordViaApi(
      generatedUsername,
      exactPassword,
    );
    try {
      await this.verifyUserExistsInTable(
        createdUser.username,
        testData.userDetails.created,
      );
    } finally {
      await this.apiDelete(testData.api.users, [createdUser.id]);
    }
  }
  async verifyRecordsFoundVisible() {
    await AssertUtils.verifyVisible(await this.recordsFoundText());
  }
}