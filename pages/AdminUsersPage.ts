import { CommonPage } from "./CommonPage";
import { AssertUtils } from "../utils/AssertUtils";

export class AdminUsersPage extends CommonPage {
  async openUsersPage() {
    await this.openPageByUrl("users");
    await this.resetSearchFiltersIfChanged();
  }

  async resetSearchFiltersIfChanged() {
    const { inputs } = this.getTestData();
    const roleText = await this.fieldByName("dropdown", "userRole").innerText();
    const statusText = await this.fieldByName("dropdown", "status").innerText();
    if (
      !roleText.includes(inputs.dropdownDefault) ||
      !statusText.includes(inputs.dropdownDefault)
    ) {
      await this.clickResetButton();
    }
  }

  async submitUsernameSearch(username: string) {
    await this.enterField("username", username);
    await this.clickSearchButton();
  }

  async searchByUsername(username: string) {
    await this.openUsersPage();
    await this.submitUsernameSearch(username);
  }

  // Shows the full, unfiltered user list (empty username search).
  async showAllUsers() {
    await this.openUsersPage();
    await this.submitUsernameSearch("");
  }

  async fillUserForm(role: string, status: string, username: string) {
    await this.selectDropdown("userRole", role);
    await this.selectDropdown("status", status);
    await this.enterField("username", username);
  }

  async createUser(username = this.generateValue("username")) {
    const { userDetails, inputs } = this.getTestData();
    const password = this.generateValue("password");

    await this.openUsersPage();
    await this.clickAddButton();
    await this.selectAutocomplete("employeeName", inputs.employeeSearch);
    await this.fillUserForm(
      userDetails.created.role,
      userDetails.created.status,
      username,
    );
    await this.enterField("password", password);
    await this.enterField("confirmPassword", password);
    await this.saveAndReturnToList();

    return username;
  }

  async cancelAddUser() {
    const { userDetails } = this.getTestData();
    const unsavedUsername = this.generateValue("username");

    await this.openUsersPage();
    await this.clickAddButton();
    await this.fillUserForm(
      userDetails.created.role,
      userDetails.created.status,
      unsavedUsername,
    );
    await this.clickCancelButton();

    return unsavedUsername;
  }

  async openEditUserForm(username: string) {
    await this.searchByUsername(username);
    await this.openEditRecord(username, "username");
  }

  async editUser(oldUsername: string) {
    const { userDetails } = this.getTestData();
    const newUsername = this.generateValue("username");

    await this.openEditUserForm(oldUsername);
    await this.fillUserForm(
      userDetails.edited.role,
      userDetails.edited.status,
      newUsername,
    );
    await this.saveAndReturnToList();

    return newUsername;
  }

  async cancelEditUser(oldUsername: string) {
    const { userDetails } = this.getTestData();
    const unsavedUsername = this.generateValue("username");

    await this.openEditUserForm(oldUsername);
    await this.fillUserForm(
      userDetails.edited.role,
      userDetails.edited.status,
      unsavedUsername,
    );
    await this.clickCancelButton();

    return unsavedUsername;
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
    await this.openDeleteUserModal(username);
    await this.clickCancelDelete();
  }

  async deleteMultipleUsers(usernames: string[]) {
    await this.showAllUsers();
    await this.deleteMultipleRecords(usernames);
  }

  async verifyUsernameSorting(usernames: string[]) {
    const [firstUser, secondUser] = usernames;
    await this.showAllUsers();
    await AssertUtils.verifyVisible(this.rowByText(firstUser));
    await AssertUtils.verifyVisible(this.rowByText(secondUser));
    await this.verifyColumnSorting("username", firstUser, secondUser);
  }

  async verifyAllMandatoryFieldErrors() {
    const { requiredFields, messages } = this.getTestData();
    await this.clickAddButton();
    await this.clickSaveButton();

    for (const field of requiredFields) {
      await this.verifyFieldValidationError(field, messages.required);
    }
    await this.verifyFieldValidationError(
      "confirmPassword",
      messages.passwordMismatch,
    );
  }

  async verifyUserRowDetails(
    username: string,
    details: { role: string; status: string },
  ) {
    const row = this.rowByText(username);
    await AssertUtils.verifyVisible(row);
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
      this.fieldByName("input", "username"),
      "",
    );
    await AssertUtils.verifyContainsText(
      this.fieldByName("dropdown", "userRole"),
      inputs.dropdownDefault,
    );
    await AssertUtils.verifyContainsText(
      this.fieldByName("dropdown", "status"),
      inputs.dropdownDefault,
    );
  }
}
