import { test } from '../fixtures/baseFixtures';

test.describe('OrangeHRM User Management Suite', () => {
  test('TC01 [Negative] - Validate all mandatory field errors on Add User form', async ({ adminUsersPage }) => {
    await adminUsersPage.verifyAllMandatoryFieldErrors();
  });

  test('TC02 [Negative] - Validate invalid Employee Name error', async ({ adminUsersPage }) => {
    const { messages } = adminUsersPage.getTestData();
    const badEmployee = `invalid_${adminUsersPage.generateRandomText()}`;
    await adminUsersPage.clickAddButton();
    await adminUsersPage.enterEmployeeNameText(badEmployee);
    await adminUsersPage.clickSaveButton();
    await adminUsersPage.verifyFieldValidationError('Employee Name', messages.invalidEmployee);
  });

  test('TC03 [Negative] - Validate short Username length error', async ({ adminUsersPage }) => {
    const { messages } = adminUsersPage.getTestData();
    await adminUsersPage.clickAddButton();
    await adminUsersPage.enterUsername('usr');
    await adminUsersPage.clickSaveButton();
    await adminUsersPage.verifyFieldValidationError('Username', messages.shortUsername);
  });

  test('TC04 [Negative] - Validate duplicate Username error on Add User form', async ({ adminUsersPage, newUser }) => {
    await adminUsersPage.clickAddButton();
    await adminUsersPage.verifyDuplicateUsernameError(newUser);
  });

  test('TC05 [Negative] - Validate short Password length error', async ({ adminUsersPage }) => {
    const { messages } = adminUsersPage.getTestData();
    await adminUsersPage.clickAddButton();
    await adminUsersPage.enterPassword('Pass1');
    await adminUsersPage.clickSaveButton();
    await adminUsersPage.verifyFieldValidationError('Password', messages.shortPassword);
  });

  test('TC06 [Negative] - Validate Password missing lowercase letter error', async ({ adminUsersPage }) => {
    const { messages } = adminUsersPage.getTestData();
    const upperPassword = `PASS@${adminUsersPage.generateRandomText().toUpperCase()}`;
    await adminUsersPage.clickAddButton();
    await adminUsersPage.enterPassword(upperPassword);
    await adminUsersPage.clickSaveButton();
    await adminUsersPage.verifyFieldValidationError('Password', messages.missingLowercase);
  });

  test('TC07 [Negative] - Validate Password missing number error', async ({ adminUsersPage }) => {
    const { messages } = adminUsersPage.getTestData();
    await adminUsersPage.clickAddButton();
    await adminUsersPage.enterPassword('Pass@abcdef');
    await adminUsersPage.clickSaveButton();
    await adminUsersPage.verifyFieldValidationError('Password', messages.missingNumber);
  });

  test('TC08 [Negative] - Validate Confirm Password mismatch error on Add User form', async ({ adminUsersPage }) => {
    await adminUsersPage.clickAddButton();
    await adminUsersPage.verifyPasswordMismatchError();
  });


  test('TC09 [Positive] - Add new user and verify user appears in list', async ({ adminUsersPage, newUser }) => {
    const { roles, statuses } = adminUsersPage.getTestData();
    await adminUsersPage.verifyUserExistsInTable(newUser, roles.ess, statuses.enabled);
  });

  test('TC10 [Positive] - Search newly created user by username', async ({ adminUsersPage, newUser }) => {
    const { roles, statuses } = adminUsersPage.getTestData();
    await adminUsersPage.verifyUserExistsInTable(newUser, roles.ess, statuses.enabled);
  });

  test('TC11 [Negative] - Search non-existent username shows No Records Found', async ({ adminUsersPage }) => {
    const ghostUsername = adminUsersPage.createDynamicUsername('btest@ghost_');
    await adminUsersPage.verifyUserNotInTable(ghostUsername);
  });

  test('TC12 [Positive] - Edit newly created user role, status and username', async ({ adminUsersPage }) => {
    const { roles, statuses } = adminUsersPage.getTestData();
    const oldUsername = await adminUsersPage.createNewUser();
    let activeUsername = oldUsername;
    try {
      const updatedUsername = await adminUsersPage.editUserDetails(oldUsername);
      activeUsername = updatedUsername;
      await adminUsersPage.verifyUserExistsInTable(updatedUsername, roles.admin, statuses.disabled);
    } finally {
      await adminUsersPage.confirmDeleteUser(activeUsername);
    }
  });

  test('TC13 [Negative] - Validate duplicate username error on Edit User form', async ({ adminUsersPage, newUser }) => {
    const { credentials } = adminUsersPage.getTestData();
    await adminUsersPage.openEditForm(newUser);
    await adminUsersPage.verifyDuplicateUsernameError(credentials.username);
  });

  test('TC14 [Negative] - Validate Confirm Password mismatch error on Edit User form', async ({ adminUsersPage, newUser }) => {
    await adminUsersPage.openEditForm(newUser);
    await adminUsersPage.toggleChangePassword();
    await adminUsersPage.verifyPasswordMismatchError();
  });

  test('TC15 [Positive] - Delete newly created user and verify removed from list', async ({ adminUsersPage }) => {
    const username = await adminUsersPage.createNewUser();
    await adminUsersPage.confirmDeleteUser(username);
    await adminUsersPage.verifyUserNotInTable(username);
  });

  test('TC16 [Negative] - Cancel delete keeps newly created user in list', async ({ adminUsersPage, newUser }) => {
    const { roles, statuses } = adminUsersPage.getTestData();
    await adminUsersPage.cancelDeleteUser(newUser);
    await adminUsersPage.verifyUserExistsInTable(newUser, roles.ess, statuses.enabled);
  });

    test('TC17 [Positive] - Sort usernames in Ascending & Descending order', async ({ adminUsersPage }) => {
    const firstUser = await adminUsersPage.createNewUser(
      adminUsersPage.createDynamicUsername('btest@123_')
    );
    const secondUser = await adminUsersPage.createNewUser(
      adminUsersPage.createDynamicUsername('btest@aaa_')
    );
    try {
      await adminUsersPage.verifyUsernameSorting(firstUser, secondUser);
    } finally {
      await adminUsersPage.confirmDeleteUser(firstUser);
      await adminUsersPage.confirmDeleteUser(secondUser);
    }
  });
});