import { test } from '../fixtures/baseFixtures';

<<<<<<< HEAD
test.describe('OrangeHRM Admin Module Automation', () => {
  test.describe('System Users Management', () => {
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
        await adminUserPage.verifyUserNotInList(`ghost_${adminUserPage.random}`);
        await adminUserPage.validateDuplicateEditAndMismatch(user);
        await adminUserPage.verifyUserInList(user.username, user.role, user.status);
        await adminUserPage.deleteUser(user.username, false);
        await adminUserPage.verifyUserInList(user.username, user.role, user.status);
      });
    });
  });

  test.describe('Job Categories Management', () => {
    test('TC09 [Positive] - Add Job Category', async ({ jobCategoryPage }) => {
      await jobCategoryPage.withTempCategory(async (categoryName) => {
        await jobCategoryPage.verifyCategoryInList(categoryName);
      });
    });

    test('TC10 [Negative] - Mandatory & duplicate Job Category validation', async ({ jobCategoryPage }) => {
      await jobCategoryPage.withTempCategory(async (existingCategory) => {
        await jobCategoryPage.validateRequiredAndDuplicate(existingCategory);
      });
    });

    test('TC11 [Positive] - Edit Job Category', async ({ jobCategoryPage }) => {
      const createdCategory = await jobCategoryPage.addJobCategory();
      let updatedCategory = createdCategory;
      try {
        updatedCategory = await jobCategoryPage.editJobCategory(createdCategory);
        await jobCategoryPage.verifyCategoryInList(updatedCategory);
      } finally {
        await jobCategoryPage.runWhen(!jobCategoryPage.page.isClosed(), () =>
          jobCategoryPage.deleteJobCategory(updatedCategory, true)
        );
      }
    });

    test('TC12 [Positive] - Delete Single Job Category', async ({ jobCategoryPage }) => {
      const categoryName = await jobCategoryPage.addJobCategory();
      await jobCategoryPage.deleteJobCategory(categoryName, true);
      await jobCategoryPage.verifyCategoryNotInList(categoryName);
    });

    test('TC13 [Positive] - Add & Delete Multiple Job Categories', async ({ jobCategoryPage }) => {
      const batchCategories: string[] = [];
      try {
        for (let i = 0; i < 2; i++) {
          const name = await jobCategoryPage.addJobCategory();
          batchCategories.push(name);
          await jobCategoryPage.verifyCategoryInList(name);
        }
        await jobCategoryPage.deleteMultipleJobCategories(batchCategories, true);
        for (const name of batchCategories) {
          await jobCategoryPage.verifyCategoryNotInList(name);
        }
      } finally {
        await jobCategoryPage.runWhen(!jobCategoryPage.page.isClosed(), () =>
          jobCategoryPage.cleanupJobCategories(batchCategories)
        );
      }
    });
=======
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
>>>>>>> origin/test/admin-search-edit-delete-user
  });
});