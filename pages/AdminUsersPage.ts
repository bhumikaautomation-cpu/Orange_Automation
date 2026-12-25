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

  async searchSharedUserGroup() {
    const { inputs, userDetails } = this.getTestData();
    await this.searchWithFilters(
      inputs.blank,
      userDetails.created.role,
      userDetails.created.status,
    );
    await this.sortColumn("username", "ascending");
  }

  async searchWithFilters(username: string, role?: string, status?: string) {
    await this.openUsersPage();
    if (role) {
      await this.selectDropdown("userRole", role);
    }
    if (status) {
      await this.selectDropdown("status", status);
    }
    await this.submitUsernameSearch(username);
  }

  async showAllUsers() {
    const { inputs } = this.getTestData();
    await this.openUsersPage();
    await this.submitUsernameSearch(inputs.blank);
  }

  async fillUserForm(role: string, status: string, username: string) {
    await this.selectDropdown("userRole", role);
    await this.selectDropdown("status", status);
    await this.enterField("username", username);
  }

  createExactLengthUsername(length: number, startText: string) {
    return this.createTextWithLength(startText, length);
  }

  async createUser(username = this.generateRandomText("username")) {
    const { userDetails, inputs } = this.getTestData();
    const generatedPassword = this.generateRandomText("password");

    await this.openUsersPage();
    await this.clickAddButton();
    await this.selectAutocomplete("employeeName", inputs.employeeSearch);
    await this.fillUserForm(
      userDetails.created.role,
      userDetails.created.status,
      username,
    );
    await this.enterField("password", generatedPassword);
    await this.enterField("confirmPassword", generatedPassword);
    await this.saveAndReturnToList();

    return username;
  }

  async cancelAddUser() {
    const { userDetails } = this.getTestData();
    await this.openUsersPage();
    return await this.cancelAddRecord("username", (draftUsername) =>
      this.fillUserForm(
        userDetails.created.role,
        userDetails.created.status,
        draftUsername,
      ),
    );
  }

  async openEditUserForm(username: string) {
    await this.searchByUsername(username);
    await this.openEditRecord(username, "username");
  }

  async editUser(oldUsername: string) {
    const { userDetails } = this.getTestData();
    await this.searchByUsername(oldUsername);
    return await this.editRecord(
      oldUsername,
      "username",
      "username",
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
      "username",
      "username",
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
    const [firstUser, secondUser] = usernames;
    await this.searchSharedUserGroup();
    await this.verifyColumnSorting("username", firstUser, secondUser);
  }

  async verifyAllMandatoryFieldErrors() {
    const { inputs, requiredFields, messages } = this.getTestData();
    await this.clickAddButton();
    await this.enterField("password", inputs.blank);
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
      this.fieldByName("input", "username"),
      inputs.blank,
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
