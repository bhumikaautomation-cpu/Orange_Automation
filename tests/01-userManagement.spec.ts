import { test } from "../fixtures/baseFixtures";

test.describe("OrangeHRM Admin - User Management Suite", () => {
  test("TC01 - Validate all mandatory field errors on Add User form", async ({
    adminUsersPage,
  }) => {
    await adminUsersPage.verifyAllMandatoryFieldErrors();
  });

  test("TC02 - Validate invalid Employee Name error", async ({
    adminUsersPage,
  }) => {
    const { messages } = adminUsersPage.getTestData();
    await adminUsersPage.clickAddButton();
    await adminUsersPage.verifyFieldError(
      "employeeName",
      adminUsersPage.createDynamicText("invalid_"),
      messages.invalidEmployee,
    );
  });

  test("TC03 - Validate short Username length error", async ({
    adminUsersPage,
  }) => {
    const { messages, limits } = adminUsersPage.getTestData();
    await adminUsersPage.clickAddButton();
    await adminUsersPage.verifyFieldError(
      "username",
      adminUsersPage.createTextWithLength("a", limits.usernameMin - 1),
      messages.shortUsername,
    );
  });

  test("TC04 - Validate duplicate Username error on Add User form", async ({
    adminUsersPage,
    newUser,
  }) => {
    const { messages } = adminUsersPage.getTestData();
    await adminUsersPage.clickAddButton();
    await adminUsersPage.verifyFieldError(
      "username",
      newUser,
      messages.duplicateUsername,
    );
  });

  test("TC05 - Validate short Password length error", async ({
    adminUsersPage,
  }) => {
    const { messages, limits } = adminUsersPage.getTestData();
    await adminUsersPage.clickAddButton();
    await adminUsersPage.verifyFieldError(
      "password",
      adminUsersPage.createTextWithLength("a1", limits.passwordMin - 1),
      messages.shortPassword,
    );
  });

  test("TC06 - Validate Password missing lowercase letter error", async ({
    adminUsersPage,
  }) => {
    const { messages } = adminUsersPage.getTestData();
    await adminUsersPage.clickAddButton();
    await adminUsersPage.verifyFieldError(
      "password",
      adminUsersPage.generateValue("password").toUpperCase(),
      messages.missingLowercase,
    );
  });

  test("TC07 - Validate Password missing number error", async ({
    adminUsersPage,
  }) => {
    const { messages } = adminUsersPage.getTestData();
    await adminUsersPage.clickAddButton();
    await adminUsersPage.verifyFieldError(
      "password",
      "Pass@abcdef",
      messages.missingNumber,
    );
  });

  test("TC08 - Validate Confirm Password mismatch error on Add User form", async ({
    adminUsersPage,
  }) => {
    const { messages } = adminUsersPage.getTestData();
    await adminUsersPage.clickAddButton();
    await adminUsersPage.enterField(
      "password",
      adminUsersPage.generateValue("password"),
    );
    await adminUsersPage.verifyFieldError(
      "confirmPassword",
      adminUsersPage.generateValue("password"),
      messages.passwordMismatch,
    );
  });

  test("TC09 - Add new user and verify user appears in list", async ({
    adminUsersPage,
    newUser,
  }) => {
    const { userDetails } = adminUsersPage.getTestData();
    await adminUsersPage.verifyUserExistsInTable(newUser, userDetails.created);
  });

  test("TC10 - Search newly created user by username returns exactly one record", async ({
    adminUsersPage,
    newUser,
  }) => {
    await adminUsersPage.searchByUsername(newUser);
    await adminUsersPage.verifyTableRowCount(1);
  });

  test("TC11 - Search non-existent username shows No Records Found", async ({
    adminUsersPage,
  }) => {
    await adminUsersPage.verifyUserNotInTable(
      adminUsersPage.generateValue("username"),
    );
  });

  test("TC12 - Edit newly created user role, status and username", async ({
    adminUsersPage,
  }) => {
    const { userDetails } = adminUsersPage.getTestData();
    let activeUsername: string | undefined;
    try {
      activeUsername = await adminUsersPage.createUser();
      activeUsername = await adminUsersPage.editUser(activeUsername);
      await adminUsersPage.verifyUserExistsInTable(
        activeUsername,
        userDetails.edited,
      );
    } finally {
      if (activeUsername) {
        await adminUsersPage.deleteUser(activeUsername);
      }
    }
  });

  test("TC13 - Validate duplicate username error on Edit User form", async ({
    adminUsersPage,
    newUser,
  }) => {
    const { credentials, messages } = adminUsersPage.getTestData();
    await adminUsersPage.openEditUserForm(newUser);
    await adminUsersPage.verifyFieldError(
      "username",
      credentials.username,
      messages.duplicateUsername,
    );
  });

  test("TC14 - Validate Confirm Password mismatch error on Edit User form", async ({
    adminUsersPage,
    newUser,
  }) => {
    const { messages } = adminUsersPage.getTestData();
    await adminUsersPage.openEditUserForm(newUser);
    await adminUsersPage.toggleField("changePassword");
    await adminUsersPage.enterField(
      "password",
      adminUsersPage.generateValue("password"),
    );
    await adminUsersPage.verifyFieldError(
      "confirmPassword",
      adminUsersPage.generateValue("password"),
      messages.passwordMismatch,
    );
  });

  test("TC15 - Delete newly created user and verify removed from list", async ({
    adminUsersPage,
    newUser,
  }) => {
    await adminUsersPage.deleteUser(newUser);
    await adminUsersPage.verifyUserNotInTable(newUser);
  });

  test("TC16 - Cancel delete keeps newly created user in list", async ({
    adminUsersPage,
    newUser,
  }) => {
    const { userDetails } = adminUsersPage.getTestData();
    await adminUsersPage.cancelDeleteUser(newUser);
    await adminUsersPage.verifyUserExistsInTable(newUser, userDetails.created);
  });

  test("TC17 - Sort usernames in Ascending & Descending order", async ({
    adminUsersPage,
    newUsers,
  }) => {
    await adminUsersPage.verifyUsernameSorting(newUsers);
  });

  test("TC18 - Delete multiple users and verify removed from list", async ({
    adminUsersPage,
    newUsers,
  }) => {
    const [firstUser, secondUser] = newUsers;
    await adminUsersPage.deleteMultipleUsers(newUsers);
    await adminUsersPage.verifyUserNotInTable(firstUser);
    await adminUsersPage.verifyUserNotInTable(secondUser);
  });

  test("TC19 - Validate maximum length Username error on Add User form", async ({
    adminUsersPage,
  }) => {
    const { messages, prefixes, limits } = adminUsersPage.getTestData();
    await adminUsersPage.clickAddButton();
    await adminUsersPage.verifyFieldError(
      "username",
      adminUsersPage.createTextWithLength(
        prefixes.username,
        limits.usernameMax + 1,
      ),
      messages.longUsername,
    );
  });

  test("TC20 - Validate Password with spaces error on Add User form", async ({
    adminUsersPage,
  }) => {
    const { messages } = adminUsersPage.getTestData();
    await adminUsersPage.clickAddButton();
    await adminUsersPage.verifyFieldError(
      "password",
      adminUsersPage.createDynamicText("Pass@ "),
      messages.passwordSpaces,
    );
  });

  test("TC21 - Validate maximum length Password error on Add User form", async ({
    adminUsersPage,
  }) => {
    const { messages, prefixes, limits } = adminUsersPage.getTestData();
    await adminUsersPage.clickAddButton();
    await adminUsersPage.verifyFieldError(
      "password",
      adminUsersPage.createTextWithLength(
        `${prefixes.password}1`,
        limits.passwordMax + 1,
      ),
      messages.longPassword,
    );
  });

  test("TC22 - Validate short Username length error on Edit User form", async ({
    adminUsersPage,
    newUser,
  }) => {
    const { messages, limits } = adminUsersPage.getTestData();
    await adminUsersPage.openEditUserForm(newUser);
    await adminUsersPage.verifyFieldError(
      "username",
      adminUsersPage.createTextWithLength("a", limits.usernameMin - 1),
      messages.shortUsername,
    );
  });

  test("TC23 - Validate short Password length error on Edit User form", async ({
    adminUsersPage,
    newUser,
  }) => {
    const { messages, limits } = adminUsersPage.getTestData();
    await adminUsersPage.openEditUserForm(newUser);
    await adminUsersPage.toggleField("changePassword");
    await adminUsersPage.verifyFieldError(
      "password",
      adminUsersPage.createTextWithLength("a1", limits.passwordMin - 1),
      messages.shortPassword,
    );
  });

  test("TC24 - Cancel edit keeps original user details in list", async ({
    adminUsersPage,
    newUser,
  }) => {
    const { userDetails } = adminUsersPage.getTestData();
    const unsavedUsername = await adminUsersPage.cancelEditUser(newUser);
    await adminUsersPage.verifyUserExistsInTable(newUser, userDetails.created);
    await adminUsersPage.verifyUserNotInTable(unsavedUsername);
  });

  test("TC25 - Search user by User Role shows matching user", async ({
    adminUsersPage,
    newUser,
  }) => {
    const { userDetails } = adminUsersPage.getTestData();
    await adminUsersPage.openUsersPage();
    await adminUsersPage.selectDropdown("userRole", userDetails.created.role);
    await adminUsersPage.submitUsernameSearch(newUser);
    await adminUsersPage.verifyUserRowDetails(newUser, userDetails.created);
  });

  test("TC26 - Search user by Status shows matching user", async ({
    adminUsersPage,
    newUser,
  }) => {
    const { userDetails } = adminUsersPage.getTestData();
    await adminUsersPage.openUsersPage();
    await adminUsersPage.selectDropdown("status", userDetails.created.status);
    await adminUsersPage.submitUsernameSearch(newUser);
    await adminUsersPage.verifyUserRowDetails(newUser, userDetails.created);
  });

  test("TC27 - Search user with non-matching User Role shows No Records Found", async ({
    adminUsersPage,
    newUser,
  }) => {
    const { userDetails } = adminUsersPage.getTestData();
    await adminUsersPage.openUsersPage();
    await adminUsersPage.selectDropdown("userRole", userDetails.edited.role);
    await adminUsersPage.submitUsernameSearch(newUser);
    await adminUsersPage.verifyNoRecordsFound();
  });

  test("TC28 - Search user with non-matching Status shows No Records Found", async ({
    adminUsersPage,
    newUser,
  }) => {
    const { userDetails } = adminUsersPage.getTestData();
    await adminUsersPage.openUsersPage();
    await adminUsersPage.selectDropdown("status", userDetails.edited.status);
    await adminUsersPage.submitUsernameSearch(newUser);
    await adminUsersPage.verifyNoRecordsFound();
  });

  test("TC29 - Reset button clears search filters", async ({
    adminUsersPage,
    newUser,
  }) => {
    const { userDetails } = adminUsersPage.getTestData();
    await adminUsersPage.openUsersPage();
    await adminUsersPage.selectDropdown("userRole", userDetails.created.role);
    await adminUsersPage.selectDropdown("status", userDetails.created.status);
    await adminUsersPage.submitUsernameSearch(newUser);
    await adminUsersPage.clickResetButton();
    await adminUsersPage.verifySearchFiltersCleared();
  });

  test("TC30 - Validate Users page opens through Admin menu click", async ({
    adminUsersPage,
  }) => {
    await adminUsersPage.dashboard.openDashboardPage();
    await adminUsersPage.openPageViaMenu("users");
  });

  test("TC31 - Validate Users page opens through direct URL without broken links", async ({
    adminUsersPage,
  }) => {
    await adminUsersPage.dashboard.openDashboardPage();
    await adminUsersPage.openPageByUrl("users");
  });

  test("TC32 - Validate invalid URL returns Not Found status", async ({
    adminUsersPage,
  }) => {
    const { urls } = adminUsersPage.getTestData();
    await adminUsersPage.verifyBrokenLink(urls.brokenLink);
  });

  test("TC33 - Validate Add User page title and form UI", async ({
    adminUsersPage,
  }) => {
    await adminUsersPage.clickAddButton();
    await adminUsersPage.verifyFormUI("addUser");
  });

  test("TC34 - Validate Edit User page title and form UI", async ({
    adminUsersPage,
    newUser,
  }) => {
    await adminUsersPage.openEditUserForm(newUser);
    await adminUsersPage.verifyFormUI("editUser");
  });

  test("TC35 - Validate Delete confirmation modal UI and close with X button", async ({
    adminUsersPage,
    newUser,
  }) => {
    await adminUsersPage.openDeleteUserModal(newUser);
    await adminUsersPage.verifyDeleteModalUI();
    await adminUsersPage.closeDeleteModalWithX();
  });

  test("TC36 - Cancel while adding user does not create the user", async ({
    adminUsersPage,
  }) => {
    const unsavedUsername = await adminUsersPage.cancelAddUser();
    await adminUsersPage.verifyUserNotInTable(unsavedUsername);
  });

  test("TC37 - Validate Username required error on Edit User form", async ({
    adminUsersPage,
    newUser,
  }) => {
    const { messages } = adminUsersPage.getTestData();
    await adminUsersPage.openEditUserForm(newUser);
    await adminUsersPage.verifyFieldError("username", "", messages.required);
  });
});
