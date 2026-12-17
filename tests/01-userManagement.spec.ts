import { test } from '../fixtures/baseFixtures';

test.describe('OrangeHRM User Management Suite', () => {
  test('TC01 - Validate all mandatory field errors on Add User form', async ({ adminUsersPage }) => {
    await adminUsersPage.verifyAllMandatoryFieldErrors();
  });

  test('TC02 - Validate invalid Employee Name error', async ({ adminUsersPage }) => {
    const { messages } = adminUsersPage.getTestData();
    const badEmployee = `invalid_${adminUsersPage.generateRandomText()}`;
    await adminUsersPage.clickAddButton();
    await adminUsersPage.enterEmployeeNameText(badEmployee);
    await adminUsersPage.clickSaveButton();
    await adminUsersPage.verifyFieldValidationError('Employee Name', messages.invalidEmployee);
  });

  test('TC03 - Validate short Username length error', async ({ adminUsersPage }) => {
    const { messages } = adminUsersPage.getTestData();
    await adminUsersPage.clickAddButton();
    await adminUsersPage.enterUsername('usr');
    await adminUsersPage.clickSaveButton();
    await adminUsersPage.verifyFieldValidationError('Username', messages.shortUsername);
  });

  test('TC04 - Validate duplicate Username error on Add User form', async ({ adminUsersPage, newUser }) => {
    await adminUsersPage.clickAddButton();
    await adminUsersPage.verifyDuplicateUsernameError(newUser);
  });

  test('TC05 - Validate short Password length error', async ({ adminUsersPage }) => {
    const { messages } = adminUsersPage.getTestData();
    await adminUsersPage.clickAddButton();
    await adminUsersPage.enterPassword('Pass1');
    await adminUsersPage.clickSaveButton();
    await adminUsersPage.verifyFieldValidationError('Password', messages.shortPassword);
  });

  test('TC06 - Validate Password missing lowercase letter error', async ({ adminUsersPage }) => {
    const { messages } = adminUsersPage.getTestData();
    const upperPassword = `PASS@${adminUsersPage.generateRandomText().toUpperCase()}`;
    await adminUsersPage.clickAddButton();
    await adminUsersPage.enterPassword(upperPassword);
    await adminUsersPage.clickSaveButton();
    await adminUsersPage.verifyFieldValidationError('Password', messages.missingLowercase);
  });

  test('TC07 - Validate Password missing number error', async ({ adminUsersPage }) => {
    const { messages } = adminUsersPage.getTestData();
    await adminUsersPage.clickAddButton();
    await adminUsersPage.enterPassword('Pass@abcdef');
    await adminUsersPage.clickSaveButton();
    await adminUsersPage.verifyFieldValidationError('Password', messages.missingNumber);
  });

  test('TC08 - Validate Confirm Password mismatch error on Add User form', async ({ adminUsersPage }) => {
    await adminUsersPage.clickAddButton();
    await adminUsersPage.verifyPasswordMismatchError();
  });

  test('TC09 - Add new user and verify user appears in list', async ({ adminUsersPage, newUser }) => {
    const { roles, statuses } = adminUsersPage.getTestData();
    await adminUsersPage.verifyUserExistsInTable(newUser, roles.ess, statuses.enabled);
  });

  test('TC10 - Search newly created user by username', async ({ adminUsersPage, newUser }) => {
    const { roles, statuses } = adminUsersPage.getTestData();
    await adminUsersPage.verifyUserExistsInTable(newUser, roles.ess, statuses.enabled);
  });

  test('TC11 - Search non-existent username shows No Records Found', async ({ adminUsersPage }) => {
    const ghostUsername = adminUsersPage.createDynamicUsername();
    await adminUsersPage.verifyUserNotInTable(ghostUsername);
  });

  test('TC12 - Edit newly created user role, status and username', async ({ adminUsersPage }) => {
    const { roles, statuses } = adminUsersPage.getTestData();
    let activeUsername: string | undefined;
    try {
      const oldUsername = await adminUsersPage.createNewUser();
      activeUsername = oldUsername;
      const updatedUsername = await adminUsersPage.editUserDetails(oldUsername);
      activeUsername = updatedUsername;
      await adminUsersPage.verifyUserExistsInTable(updatedUsername, roles.admin, statuses.disabled);
    } finally {
      if (activeUsername) {
        await adminUsersPage.confirmDeleteUser(activeUsername);
      }
    }
  });

  test('TC13 - Validate duplicate username error on Edit User form', async ({ adminUsersPage, newUser }) => {
    const { credentials } = adminUsersPage.getTestData();
    await adminUsersPage.openEditForm(newUser);
    await adminUsersPage.verifyDuplicateUsernameError(credentials.username);
  });

  test('TC14 - Validate Confirm Password mismatch error on Edit User form', async ({ adminUsersPage, newUser }) => {
    await adminUsersPage.openEditForm(newUser);
    await adminUsersPage.toggleChangePassword();
    await adminUsersPage.verifyPasswordMismatchError();
  });

  test('TC15 - Delete newly created user and verify removed from list', async ({ adminUsersPage }) => {
    const username = await adminUsersPage.createNewUser();
    await adminUsersPage.confirmDeleteUser(username);
    await adminUsersPage.verifyUserNotInTable(username);
  });

  test('TC16 - Cancel delete keeps newly created user in list', async ({ adminUsersPage, newUser }) => {
    const { roles, statuses } = adminUsersPage.getTestData();
    await adminUsersPage.cancelDeleteUser(newUser);
    await adminUsersPage.verifyUserExistsInTable(newUser, roles.ess, statuses.enabled);
  });

  test('TC17 - Sort usernames in Ascending & Descending order', async ({ adminUsersPage }) => {
    let firstUser: string | undefined;
    let secondUser: string | undefined;
    try {
      firstUser = await adminUsersPage.createNewUser(
        adminUsersPage.createDynamicUsername('btest@123_')
      );
      secondUser = await adminUsersPage.createNewUser(
        adminUsersPage.createDynamicUsername('btest@aaa_')
      );
      await adminUsersPage.verifyUsernameSorting(firstUser, secondUser);
    } finally {
      if (firstUser) {
        await adminUsersPage.confirmDeleteUser(firstUser);
      }
      if (secondUser) {
        await adminUsersPage.confirmDeleteUser(secondUser);
      }
    }
  });

  test('TC18 - Validate max 40 characters Username error on Add User form', async ({ adminUsersPage }) => {
    const { messages } = adminUsersPage.getTestData();
    await adminUsersPage.clickAddButton();
    await adminUsersPage.enterUsername(`btest@${'a'.repeat(36)}`);
    await adminUsersPage.clickSaveButton();
    await adminUsersPage.verifyFieldValidationError('Username', messages.longUsername);
    await adminUsersPage.clickCancelButton();
  });

  test('TC19 - Validate Password with spaces error on Add User form', async ({ adminUsersPage }) => {
    const { messages } = adminUsersPage.getTestData();
    await adminUsersPage.clickAddButton();
    await adminUsersPage.enterPassword(adminUsersPage.createPasswordWithSpaces());
    await adminUsersPage.clickSaveButton();
    await adminUsersPage.verifyFieldValidationError('Password', messages.passwordSpaces);
    await adminUsersPage.clickCancelButton();
  });

  test('TC20 - Validate max 64 characters Password error on Add User form', async ({ adminUsersPage }) => {
    const { messages } = adminUsersPage.getTestData();
    await adminUsersPage.clickAddButton();
    await adminUsersPage.enterPassword(`Pass@1${'a'.repeat(60)}`);
    await adminUsersPage.clickSaveButton();
    await adminUsersPage.verifyFieldValidationError('Password', messages.longPassword);
    await adminUsersPage.clickCancelButton();
  });

  test('TC21 - Validate short Username length error on Edit User form', async ({ adminUsersPage, newUser }) => {
    const { messages } = adminUsersPage.getTestData();
    await adminUsersPage.openEditForm(newUser);
    await adminUsersPage.enterUsername('usr');
    await adminUsersPage.clickSaveButton();
    await adminUsersPage.verifyFieldValidationError('Username', messages.shortUsername);
    await adminUsersPage.clickCancelButton();
  });

  test('TC22 - Validate short Password length error on Edit User form', async ({ adminUsersPage, newUser }) => {
    const { messages } = adminUsersPage.getTestData();
    await adminUsersPage.openEditForm(newUser);
    await adminUsersPage.toggleChangePassword();
    await adminUsersPage.enterPassword('Pass1');
    await adminUsersPage.clickSaveButton();
    await adminUsersPage.verifyFieldValidationError('Password', messages.shortPassword);
    await adminUsersPage.clickCancelButton();
  });

  test('TC23 - Cancel edit keeps original user details in list', async ({ adminUsersPage, newUser }) => {
    const { roles, statuses } = adminUsersPage.getTestData();
    const unsavedUsername = await adminUsersPage.cancelEditUser(newUser);
    await adminUsersPage.verifyUserExistsInTable(newUser, roles.ess, statuses.enabled);
    await adminUsersPage.verifyUserNotInTable(unsavedUsername);
  });
});