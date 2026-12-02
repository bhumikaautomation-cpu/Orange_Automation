import { BrowserContext } from '@playwright/test';
import { test } from '../fixtures/baseFixtures';
import { CreatedUser } from '../pages/AdminUserPage';
import { LoginPage } from '../pages/LoginPage';
import { AssertUtils, SortDirection } from '../utils/AssertUtils';
import { PlaywrightActions } from '../utils/Actions';

type SavedAuthState = Awaited<ReturnType<BrowserContext['storageState']>>;

test.describe('OrangeHRM Admin Module Automation', () => {
  let authState: SavedAuthState;

  // 1. Logs in ONCE before all tests and saves the session in memory
  test.beforeAll(async ({ browser, baseURL }) => {
    const context = await browser.newContext({
      baseURL,
      storageState: undefined,
    });
    const page = await context.newPage();
    const loginPage = new LoginPage(page);

    const data = loginPage.getUserData();
    await loginPage.open();
    await loginPage.login(data.credentials.username, data.credentials.password);

    authState = await context.storageState();
    await context.close();
  });

  // 2. Reuses the saved session for every test automatically
  test.use({
    storageState: async ({}, use) => {
      await use(authState);
    },
  });

  // =========================================================================
  // SECTION 1: SYSTEM USERS MANAGEMENT (TC01 - TC08 — Independent Tests)
  // =========================================================================

  test.describe('System Users Management', () => {
    test.beforeEach(async ({ adminUserPage }) => {
      await adminUserPage.navigate();
    });

    test('TC01 [Negative] - Mandatory fields validation', async ({ adminUserPage }) => {
      await adminUserPage.validateMandatoryFields();
    });

    test('TC02 [Negative] - Invalid inputs, password rules & duplicate username', async ({ adminUserPage }) => {
      const existingUser = (await adminUserPage.getExistingUsername())?.trim() || 'Admin';
      await adminUserPage.validateInvalidInputs(existingUser);
    });

    test('TC03 [Positive] - Add User', async ({ adminUserPage, page }) => {
      const createdUser = await adminUserPage.addUser();
      try {
        await adminUserPage.verifyUserInList(createdUser.username, createdUser.role, createdUser.status);
      } finally {
        if (!page.isClosed()) {
          await adminUserPage.deleteUser(createdUser.username, true);
        }
      }
    });

    test('TC04 [Positive] - Search User', async ({ adminUserPage, page }) => {
      const createdUser = await adminUserPage.addUser();
      try {
        await adminUserPage.searchUser(createdUser.username);
        await adminUserPage.verifyUserInList(createdUser.username, createdUser.role, createdUser.status);
      } finally {
        if (!page.isClosed()) {
          await adminUserPage.deleteUser(createdUser.username, true);
        }
      }
    });

    test('TC05 [Positive] - Edit User', async ({ adminUserPage, page }) => {
      let currentUser = await adminUserPage.addUser();
      try {
        currentUser = await adminUserPage.editUser(currentUser);
        await adminUserPage.verifyUserInList(currentUser.username, currentUser.role, currentUser.status);
      } finally {
        if (!page.isClosed()) {
          await adminUserPage.deleteUser(currentUser.username, true);
        }
      }
    });

    test('TC06 [Positive] - Delete User', async ({ adminUserPage }) => {
      const createdUser = await adminUserPage.addUser();
      await adminUserPage.deleteUser(createdUser.username, true);
      await adminUserPage.verifyUserNotInList(createdUser.username);
    });

    test('TC07 [Positive] - Sort Username Ascending & Descending', async ({ adminUserPage, page }) => {
      const suffix = PlaywrightActions.randomString.toLowerCase();
      const mixedUsernames = [
        `_123alpha_${suffix}`,
        `99_beta_${suffix}`,
      ];
      const seededUsers: CreatedUser[] = [];
      const directions: SortDirection[] = ['Ascending', 'Descending'];

      try {
        for (const username of mixedUsernames) {
          const user = await adminUserPage.addUser({ username });
          seededUsers.push(user);
        }
        for (const order of directions) {
          const usernames = await adminUserPage.sortByUsername(order);
          AssertUtils.verifySorted(usernames, order);
        }
      } finally {
        if (!page.isClosed()) {
          for (const user of seededUsers) {
            await adminUserPage.deleteUser(user.username, true);
          }
        }
      }
    });

    test('TC08 [Negative] - Search, Edit & Delete negative scenarios on newly created user', async ({
      adminUserPage,
      page,
    }) => {
      const existingUser = 'Admin';
      const user = await adminUserPage.addUser();

      try {
        const nonExistentUser = `ghost_${PlaywrightActions.randomString.toLowerCase()}`;
        await adminUserPage.verifyUserNotInList(nonExistentUser);
        await adminUserPage.validateDuplicateEditAndMismatch(user, existingUser);
        await adminUserPage.verifyUserInList(user.username, user.role, user.status);
        await adminUserPage.deleteUser(user.username, false);
        await adminUserPage.verifyUserInList(user.username, user.role, user.status);
      } finally {
        if (!page.isClosed()) {
          await adminUserPage.deleteUser(user.username, true);
        }
      }
    });
  });

  // =========================================================================
  // SECTION 2: JOB CATEGORIES MANAGEMENT (TC09 - TC13 — Independent Tests)
  // =========================================================================

  test.describe('Job Categories Management', () => {
    test.beforeEach(async ({ jobCategoryPage }) => {
      await jobCategoryPage.navigate();
    });

    test('TC09 [Positive] - Add Job Category', async ({ jobCategoryPage, page }) => {
      const categoryName = await jobCategoryPage.addJobCategory();
      try {
        await jobCategoryPage.verifyCategoryInList(categoryName);
      } finally {
        if (!page.isClosed()) {
          await jobCategoryPage.deleteJobCategory(categoryName, true);
        }
      }
    });

    test('TC10 [Negative] - Mandatory & duplicate Job Category validation', async ({ jobCategoryPage, page }) => {
      const existingCategory = await jobCategoryPage.addJobCategory();
      try {
        await jobCategoryPage.validateRequiredAndDuplicate(existingCategory);
      } finally {
        if (!page.isClosed()) {
          await jobCategoryPage.deleteJobCategory(existingCategory, true);
        }
      }
    });

    test('TC11 [Positive] - Edit Job Category', async ({ jobCategoryPage, page }) => {
      let currentCategory = await jobCategoryPage.addJobCategory();
      try {
        currentCategory = await jobCategoryPage.editJobCategory(currentCategory);
        await jobCategoryPage.verifyCategoryInList(currentCategory);
      } finally {
        if (!page.isClosed()) {
          await jobCategoryPage.deleteJobCategory(currentCategory, true);
        }
      }
    });

    test('TC12 [Positive] - Delete Single Job Category', async ({ jobCategoryPage }) => {
      const categoryName = await jobCategoryPage.addJobCategory();
      await jobCategoryPage.deleteJobCategory(categoryName, true);
      await jobCategoryPage.verifyCategoryNotInList(categoryName);
    });

    test('TC13 [Positive] - Add & Delete Multiple Job Categories', async ({ jobCategoryPage, page }) => {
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
        if (!page.isClosed()) {
          await jobCategoryPage.cleanupJobCategories(batchCategories);
        }
      }
    });
  });
});