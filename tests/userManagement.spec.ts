import { test } from '../fixtures/baseFixtures';
import { PlaywrightActions } from '../utils/Actions';

test.describe('OrangeHRM Admin User Management', () => {
  test('TC01 [Negative] - Mandatory fields validation', async ({ adminUserPage }) => {
    await adminUserPage.validateMandatoryFields();
  });

  test('TC02 [Negative] - Invalid inputs, password rules & duplicate username', async ({ adminUserPage }) => {
    await adminUserPage.validateInvalidInputs();
  });

  test('TC03 [Positive] - Add User', async ({ adminUserPage }) => {
    await adminUserPage.withTempUser(async (user) => {
      await adminUserPage.verifyUserInList(user.username, user.role, user.status);
    });
  });

  test('TC04 [Positive] - Search User', async ({ adminUserPage }) => {
    await adminUserPage.withTempUser(async (user) => {
      await adminUserPage.searchUser(user.username);
      await adminUserPage.verifyUserInList(user.username, user.role, user.status);
    });
  });

  test('TC05 [Positive] - Edit User', async ({ adminUserPage }) => {
    const createdUser = await adminUserPage.addUser();
    let updatedUser = createdUser;
    try {
      updatedUser = await adminUserPage.editUser(createdUser);
      await adminUserPage.verifyUserInList(updatedUser.username, updatedUser.role, updatedUser.status);
    } finally {
      await adminUserPage.runWhen(!adminUserPage.page.isClosed(), () =>
        adminUserPage.deleteUser(updatedUser.username, true)
      );
    }
  });

  test('TC06 [Positive] - Delete User', async ({ adminUserPage }) => {
    const createdUser = await adminUserPage.addUser();
    await adminUserPage.deleteUser(createdUser.username, true);
    await adminUserPage.verifyUserNotInList(createdUser.username);
  });

  test('TC07 [Positive] - Sort Username Ascending & Descending', async ({ adminUserPage }) => {
    await adminUserPage.verifyUsernameSorting();
  });

  test('TC08 [Negative] - Search, Edit & Delete negative scenarios on newly created user', async ({ adminUserPage }) => {
    await adminUserPage.withTempUser(async (user) => {
      await adminUserPage.verifyUserNotInList(`ghost_${PlaywrightActions.generateRandomString()}`);
      await adminUserPage.validateDuplicateEditAndMismatch(user);
      await adminUserPage.verifyUserInList(user.username, user.role, user.status);
      await adminUserPage.deleteUser(user.username, false);
      await adminUserPage.verifyUserInList(user.username, user.role, user.status);
    });
  });
});