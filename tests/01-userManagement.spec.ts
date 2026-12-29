import { test } from "../fixtures/baseFixtures";
import { TEST_KEYS } from "../pages/CommonPage";

test.describe("OrangeHRM Admin - User Management Suite", () => {
  test("TC01 - Validate all mandatory field errors on Add User form", async ({
    adminUsersPage,
  }) => {
    await adminUsersPage.verifyAllMandatoryFieldErrors();
  });

  test("TC02 - Validate invalid Employee Name error", async ({
    adminUsersPage,
  }) => {
    const testData = adminUsersPage.getTestData();
    await adminUsersPage.clickAddButton();
    await adminUsersPage.verifyFieldError(
      TEST_KEYS.fields.employeeNameField,
      `${testData.inputs.invalidEmployeePrefix}${await adminUsersPage.generateRandomText()}`,
      testData.messages.invalidEmployee,
    );
  });

  test("TC03 - Validate short Username length error", async ({
    adminUsersPage,
  }) => {
    const testData = adminUsersPage.getTestData();
    await adminUsersPage.clickAddButton();
    await adminUsersPage.verifyFieldError(
      TEST_KEYS.fields.usernameField,
      await adminUsersPage.createTextWithLength(
        testData.inputs.shortUsernameStart,
        testData.limits.usernameMin - 1,
      ),
      testData.messages.shortUsername,
    );
  });

  test("TC04 - Validate duplicate Username error on Add User form", async ({
    adminUsersPage,
    newUser,
  }) => {
    const testData = adminUsersPage.getTestData();
    await adminUsersPage.clickAddButton();
    await adminUsersPage.verifyFieldError(
      TEST_KEYS.fields.usernameField,
      newUser,
      testData.messages.duplicateUsername,
    );
  });

  test("TC05 - Validate short Password length error", async ({
    adminUsersPage,
  }) => {
    const testData = adminUsersPage.getTestData();
    await adminUsersPage.clickAddButton();
    await adminUsersPage.verifyFieldError(
      TEST_KEYS.fields.passwordField,
      await adminUsersPage.createTextWithLength(
        testData.inputs.shortPasswordStart,
        testData.limits.passwordMin - 1,
      ),
      testData.messages.shortPassword,
    );
  });

  test("TC06 - Validate Password missing lowercase letter error", async ({
    adminUsersPage,
  }) => {
    const testData = adminUsersPage.getTestData();
    await adminUsersPage.clickAddButton();
    await adminUsersPage.verifyFieldError(
      TEST_KEYS.fields.passwordField,
      (
        await adminUsersPage.generateRandomText(
          TEST_KEYS.prefixes.passwordPrefix,
        )
      ).toUpperCase(),
      testData.messages.missingLowercase,
    );
  });

  test("TC07 - Validate Password missing number error", async ({
    adminUsersPage,
  }) => {
    const testData = adminUsersPage.getTestData();
    await adminUsersPage.clickAddButton();
    await adminUsersPage.verifyFieldError(
      TEST_KEYS.fields.passwordField,
      testData.inputs.passwordWithoutNumber,
      testData.messages.missingNumber,
    );
  });

  test("TC08 - Validate Confirm Password mismatch error on Add User form", async ({
    adminUsersPage,
  }) => {
    const testData = adminUsersPage.getTestData();
    await adminUsersPage.clickAddButton();
    await adminUsersPage.enterField(
      TEST_KEYS.fields.passwordField,
      await adminUsersPage.generateRandomText(
        TEST_KEYS.prefixes.passwordPrefix,
      ),
    );
    await adminUsersPage.verifyFieldError(
      TEST_KEYS.fields.confirmPasswordField,
      await adminUsersPage.generateRandomText(
        TEST_KEYS.prefixes.passwordPrefix,
      ),
      testData.messages.passwordMismatch,
    );
  });

  test("TC09 - Add new user and verify user appears in list", async ({
    adminUsersPage,
    newUser,
  }) => {
    const testData = adminUsersPage.getTestData();
    await adminUsersPage.verifyUserExistsInTable(
      newUser,
      testData.userDetails.created,
    );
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
      await adminUsersPage.generateRandomText(
        TEST_KEYS.prefixes.usernamePrefix,
      ),
    );
  });

  test("TC12 - Edit newly created user role, status and username", async ({
    adminUsersPage,
    newUser,
  }) => {
    const testData = adminUsersPage.getTestData();
    const editedUsername = await adminUsersPage.editUser(newUser);
    await adminUsersPage.verifyUserExistsInTable(
      editedUsername,
      testData.userDetails.edited,
    );
  });

  test("TC13 - Validate duplicate username error on Edit User form", async ({
    adminUsersPage,
    newUser,
  }) => {
    const testData = adminUsersPage.getTestData();
    await adminUsersPage.openEditUserForm(newUser);
    await adminUsersPage.verifyFieldError(
      TEST_KEYS.fields.usernameField,
      testData.credentials.username,
      testData.messages.duplicateUsername,
    );
  });

  test("TC14 - Validate Confirm Password mismatch error on Edit User form", async ({
    adminUsersPage,
    newUser,
  }) => {
    const testData = adminUsersPage.getTestData();
    await adminUsersPage.openEditUserForm(newUser);
    await adminUsersPage.toggleField(TEST_KEYS.fields.changePasswordCheckbox);
    await adminUsersPage.enterField(
      TEST_KEYS.fields.passwordField,
      await adminUsersPage.generateRandomText(
        TEST_KEYS.prefixes.passwordPrefix,
      ),
    );
    await adminUsersPage.verifyFieldError(
      TEST_KEYS.fields.confirmPasswordField,
      await adminUsersPage.generateRandomText(
        TEST_KEYS.prefixes.passwordPrefix,
      ),
      testData.messages.passwordMismatch,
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
    const testData = adminUsersPage.getTestData();
    await adminUsersPage.cancelDeleteUser(newUser);
    await adminUsersPage.verifyUserExistsInTable(
      newUser,
      testData.userDetails.created,
    );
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
    await adminUsersPage.deleteMultipleUsers(newUsers);
    for (const createdUsername of newUsers) {
      await adminUsersPage.verifyUserNotInTable(createdUsername);
    }
  });

  test("TC19 - Validate maximum length Username error on Add User form", async ({
    adminUsersPage,
  }) => {
    const testData = adminUsersPage.getTestData();
    await adminUsersPage.clickAddButton();
    await adminUsersPage.verifyFieldError(
      TEST_KEYS.fields.usernameField,
      await adminUsersPage.createTextWithLength(
        testData.prefixes.username,
        testData.limits.usernameMax + 1,
      ),
      testData.messages.longUsername,
    );
  });

  test("TC20 - Validate Password with spaces error on Add User form", async ({
    adminUsersPage,
  }) => {
    const testData = adminUsersPage.getTestData();
    await adminUsersPage.clickAddButton();
    await adminUsersPage.verifyFieldError(
      TEST_KEYS.fields.passwordField,
      `${testData.inputs.passwordWithSpacePrefix}${await adminUsersPage.generateRandomText()}`,
      testData.messages.passwordSpaces,
    );
  });

  test("TC21 - Validate maximum length Password error on Add User form", async ({
    adminUsersPage,
  }) => {
    const testData = adminUsersPage.getTestData();
    await adminUsersPage.clickAddButton();
    await adminUsersPage.verifyFieldError(
      TEST_KEYS.fields.passwordField,
      await adminUsersPage.createTextWithLength(
        `${testData.prefixes.password}${testData.inputs.passwordNumberSuffix}`,
        testData.limits.passwordMax + 1,
      ),
      testData.messages.longPassword,
    );
  });

  test("TC22 - Validate short Username length error on Edit User form", async ({
    adminUsersPage,
    newUser,
  }) => {
    const testData = adminUsersPage.getTestData();
    await adminUsersPage.openEditUserForm(newUser);
    await adminUsersPage.verifyFieldError(
      TEST_KEYS.fields.usernameField,
      await adminUsersPage.createTextWithLength(
        testData.inputs.shortUsernameStart,
        testData.limits.usernameMin - 1,
      ),
      testData.messages.shortUsername,
    );
  });

  test("TC23 - Validate short Password length error on Edit User form", async ({
    adminUsersPage,
    newUser,
  }) => {
    const testData = adminUsersPage.getTestData();
    await adminUsersPage.openEditUserForm(newUser);
    await adminUsersPage.toggleField(TEST_KEYS.fields.changePasswordCheckbox);
    await adminUsersPage.verifyFieldError(
      TEST_KEYS.fields.passwordField,
      await adminUsersPage.createTextWithLength(
        testData.inputs.shortPasswordStart,
        testData.limits.passwordMin - 1,
      ),
      testData.messages.shortPassword,
    );
  });

  test("TC24 - Cancel edit keeps original user details in list", async ({
    adminUsersPage,
    newUser,
  }) => {
    const testData = adminUsersPage.getTestData();
    const unsavedUsername = await adminUsersPage.cancelEditUser(newUser);
    await adminUsersPage.verifyUserExistsInTable(
      newUser,
      testData.userDetails.created,
    );
    await adminUsersPage.verifyUserNotInTable(unsavedUsername);
  });

  test("TC25 - Search user by User Role shows matching user", async ({
    adminUsersPage,
    newUser,
  }) => {
    const testData = adminUsersPage.getTestData();
    await adminUsersPage.searchWithFilters(
      newUser,
      testData.userDetails.created.role,
    );
    await adminUsersPage.verifyUserRowDetails(
      newUser,
      testData.userDetails.created,
    );
  });

  test("TC26 - Search user by Status shows matching user", async ({
    adminUsersPage,
    newUser,
  }) => {
    const testData = adminUsersPage.getTestData();
    await adminUsersPage.searchWithFilters(
      newUser,
      undefined,
      testData.userDetails.created.status,
    );
    await adminUsersPage.verifyUserRowDetails(
      newUser,
      testData.userDetails.created,
    );
  });

  test("TC27 - Search user with non-matching User Role shows No Records Found", async ({
    adminUsersPage,
    newUser,
  }) => {
    const testData = adminUsersPage.getTestData();
    await adminUsersPage.searchWithFilters(
      newUser,
      testData.userDetails.edited.role,
    );
    await adminUsersPage.verifyNoRecordsFound();
  });

  test("TC28 - Search user with non-matching Status shows No Records Found", async ({
    adminUsersPage,
    newUser,
  }) => {
    const testData = adminUsersPage.getTestData();
    await adminUsersPage.searchWithFilters(
      newUser,
      undefined,
      testData.userDetails.edited.status,
    );
    await adminUsersPage.verifyNoRecordsFound();
  });

  test("TC29 - Reset button clears search filters", async ({
    adminUsersPage,
    newUser,
  }) => {
    const testData = adminUsersPage.getTestData();
    await adminUsersPage.searchWithFilters(
      newUser,
      testData.userDetails.created.role,
      testData.userDetails.created.status,
    );
    await adminUsersPage.clickResetButton();
    await adminUsersPage.verifySearchFiltersCleared();
  });

  test("TC30 - Validate Users page opens through Admin menu click", async ({
    adminUsersPage,
  }) => {
    await adminUsersPage.dashboard.openDashboardPage();
    await adminUsersPage.openPageViaMenu(TEST_KEYS.pages.usersPage);
  });

  test("TC31 - Validate Users page opens through direct URL without broken links", async ({
    adminUsersPage,
  }) => {
    await adminUsersPage.dashboard.openDashboardPage();
    await adminUsersPage.openPageByUrl(TEST_KEYS.pages.usersPage);
  });

  test("TC32 - Validate invalid URL and server error 500 handling", async ({
    adminUsersPage,
  }) => {
    const testData = adminUsersPage.getTestData();
    await adminUsersPage.verifyBrokenLink(testData.urls.brokenLink);
    await adminUsersPage.verifyBrokenLink(
      testData.pages.users.path,
      testData.statusCodes.serverError,
    );
  });

  test("TC33 - Validate Add User page title and form UI", async ({
    adminUsersPage,
  }) => {
    await adminUsersPage.clickAddButton();
    await adminUsersPage.verifyFormUI(TEST_KEYS.forms.addUserForm);
  });

  test("TC34 - Validate Edit User page title and form UI", async ({
    adminUsersPage,
    newUser,
  }) => {
    await adminUsersPage.openEditUserForm(newUser);
    await adminUsersPage.verifyFormUI(TEST_KEYS.forms.editUserForm);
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
    const testData = adminUsersPage.getTestData();
    await adminUsersPage.openEditUserForm(newUser);
    await adminUsersPage.verifyFieldError(
      TEST_KEYS.fields.usernameField,
      testData.inputs.blank,
      testData.messages.required,
    );
  });

  test("TC38 - Cancel delete multiple keeps users in list", async ({
    adminUsersPage,
    newUsers,
  }) => {
    const testData = adminUsersPage.getTestData();
    await adminUsersPage.cancelDeleteMultipleUsers(newUsers);
    for (const createdUsername of newUsers) {
      await adminUsersPage.verifyUserExistsInTable(
        createdUsername,
        testData.userDetails.created,
      );
    }
  });

  test("TC39 - Add user with exact 5-character username and verify in list", async ({
    adminUsersPage,
  }) => {
    const testData = adminUsersPage.getTestData();
    const exactMinUsername = await adminUsersPage.createExactLengthUsername(
      testData.limits.usernameMin,
      await adminUsersPage.generateRandomText(),
    );
    const createdUser =
      await adminUsersPage.createUserRecordViaApi(exactMinUsername);
    try {
      await adminUsersPage.verifyUserExistsInTable(
        createdUser.username,
        testData.userDetails.created,
      );
    } finally {
      await adminUsersPage.apiDelete(testData.api.users, [createdUser.id]);
    }
  });

  test("TC40 - Add user with exact 40-character username and verify in list", async ({
    adminUsersPage,
  }) => {
    const testData = adminUsersPage.getTestData();
    const exactMaxUsername = await adminUsersPage.createExactLengthUsername(
      testData.limits.usernameMax,
      await adminUsersPage.generateRandomText(
        TEST_KEYS.prefixes.usernamePrefix,
      ),
    );
    const createdUser =
      await adminUsersPage.createUserRecordViaApi(exactMaxUsername);
    try {
      await adminUsersPage.verifyUserExistsInTable(
        createdUser.username,
        testData.userDetails.created,
      );
    } finally {
      await adminUsersPage.apiDelete(testData.api.users, [createdUser.id]);
    }
  });

  test("TC41 - Validate Records Found count matches table rows", async ({
    adminUsersPage,
    newUser,
  }) => {
    await adminUsersPage.searchByUsername(newUser);
    await adminUsersPage.verifyRecordsFoundCount();
  });

  test("TC42 - Validate whitespace-only Employee Name error on Add User form", async ({
    adminUsersPage,
  }) => {
    const testData = adminUsersPage.getTestData();
    await adminUsersPage.clickAddButton();
    await adminUsersPage.verifyFieldError(
      TEST_KEYS.fields.employeeNameField,
      testData.inputs.whitespace,
      testData.messages.required,
    );
  });

  test("TC43 - Validate whitespace-only Username error on Add User form", async ({
    adminUsersPage,
  }) => {
    const testData = adminUsersPage.getTestData();
    await adminUsersPage.clickAddButton();
    await adminUsersPage.verifyFieldError(
      TEST_KEYS.fields.usernameField,
      testData.inputs.whitespace,
      testData.messages.required,
    );
  });

  test("TC44 - Validate bulk delete confirmation modal UI and close with X button", async ({
    adminUsersPage,
    newUsers,
  }) => {
    const testData = adminUsersPage.getTestData();
    await adminUsersPage.searchSharedUserGroup();
    await adminUsersPage.selectMultipleRecords(newUsers);
    await adminUsersPage.clickDeleteSelected();
    await adminUsersPage.verifyDeleteModalUI();
    await adminUsersPage.closeDeleteModalWithX();
    for (const createdUsername of newUsers) {
      await adminUsersPage.verifyUserExistsInTable(
        createdUsername,
        testData.userDetails.created,
      );
    }
  });

  test("TC45 - Validate whitespace-only Password error on Add User form", async ({
    adminUsersPage,
  }) => {
    const testData = adminUsersPage.getTestData();
    await adminUsersPage.clickAddButton();
    await adminUsersPage.verifyFieldError(
      TEST_KEYS.fields.passwordField,
      testData.inputs.whitespace,
      testData.messages.required,
    );
  });

  test("TC46 - Edit user and delete edited user cleanly", async ({
    adminUsersPage,
    newUser,
  }) => {
    const testData = adminUsersPage.getTestData();
    let usernameToDelete = newUser;
    try {
      const editedUsername = await adminUsersPage.editUser(newUser);
      usernameToDelete = editedUsername;
      await adminUsersPage.verifyUserExistsInTable(
        editedUsername,
        testData.userDetails.edited,
      );
    } finally {
      await adminUsersPage.deleteUser(usernameToDelete);
      await adminUsersPage.verifyUserNotInTable(usernameToDelete);
    }
  });

  test("TC47 - Validate Heading of System Users page", async ({
    adminUsersPage,
  }) => {
    const testData = adminUsersPage.getTestData();
    await adminUsersPage.verifyPageHeading(testData.headings.systemUsers);
  });
});
