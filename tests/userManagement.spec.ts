import { test } from '../fixtures/baseFixtures';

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
  });
});