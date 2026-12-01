import { BrowserContext } from '@playwright/test';
import { test, expect } from '../fixtures/baseFixtures';
import { CreatedUser } from '../pages/AdminUserPage';
import { LoginPage } from '../pages/LoginPage';
import { AssertUtils, SortDirection } from '../utils/AssertUtils';
import { PlaywrightActions } from '../utils/Actions';
import { WaitUtils } from '../utils/waitUtils';


type SavedAuthState = Awaited<ReturnType<BrowserContext['storageState']>>;

test.describe('OrangeHRM Admin User Management', () => {
  test.describe.configure({ mode: 'serial' });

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
    await loginPage.openWebsite('/');
    await loginPage.login(data.credentials.username, data.credentials.password);

    authState = await context.storageState();
    await context.close();
  });

  // 2. Reuses the saved session for every test automatically
  test.use({
    storageState: async ({ }, use) => {
      await use(authState);
    },
  });

  // 3. Opens baseURL (auto-redirects to Dashboard) and clicks Admin step-by-step
  test.beforeEach(async ({ adminUserPage }) => {
    await adminUserPage.navigate();
  });

  // =========================================================================
  // NEGATIVE FIELD VALIDATIONS (TC01 - TC02)
  // =========================================================================

  test('TC01 [Negative] - Mandatory fields validation', async ({ adminUserPage }) => {
    await adminUserPage.validateMandatoryFields();
  });

  test('TC02 [Negative] - Invalid inputs, password rules & duplicate username', async ({ adminUserPage }) => {
    const existingUser = (await adminUserPage.getExistingUsername())?.trim() || 'Admin';
    await adminUserPage.validateInvalidInputs(existingUser);
  });

  // =========================================================================
  // INDEPENDENT POSITIVE CRUD TEST CASES (TC03 - TC06)
  // =========================================================================

  test('TC03 [Positive] - Add User', async ({ adminUserPage, page }) => {
    let newUser: CreatedUser | undefined;
    try {
      newUser = await adminUserPage.addUser();
      await adminUserPage.verifyUserInList(newUser.username, newUser.role, newUser.status);
    } finally {
      if (newUser && !page.isClosed()) {
        await adminUserPage.deleteUser(newUser.username, true);
      }
    }
  });

  test('TC04 [Positive] - Search User', async ({ adminUserPage, page }) => {
    const newUser = await adminUserPage.addUser();
    try {
      await adminUserPage.searchUser(newUser.username);
      await adminUserPage.verifyUserInList(newUser.username, newUser.role, newUser.status);
    } finally {
      if (!page.isClosed()) {
        await adminUserPage.deleteUser(newUser.username, true);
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
    const newUser = await adminUserPage.addUser();
    await adminUserPage.verifyUserInList(newUser.username, newUser.role, newUser.status);

    await adminUserPage.deleteUser(newUser.username, true);
    await adminUserPage.verifyUserNotInList(newUser.username);
  });
  // =========================================================================
  // SORT USERNAME ASCENDING & DESCENDING (TC07)
  // =========================================================================

  test('TC07 [Positive] - Sort Username Ascending & Descending', async ({ adminUserPage, page }) => {
    const suffix = PlaywrightActions.generateRandom('abcdefghijklmnopqrstuvwxyz', 4);
    const specialUsername = `_99alpha_${suffix}`;
    const directions: SortDirection[] = ['Ascending', 'Descending'];
    let createdUserId: number | undefined;

    try {
      // 1. Fetch a valid empNumber directly from the PIM Employees API
      const empRes = await page.request.get('/web/index.php/api/v2/pim/employees?limit=1');
      expect(empRes.ok()).toBeTruthy();
      const empBody = await empRes.json();
      const empNumber = empBody.data[0]?.empNumber;
      expect(empNumber).toBeDefined();

      // 2. Seed the special-character user via API (~300ms)
      const createRes = await page.request.post('/web/index.php/api/v2/admin/users', {
        data: {
          username: specialUsername,
          password: 'Password@123',
          status: true,
          userRoleId: 2,
          empNumber,
        },
      });
      expect(createRes.ok()).toBeTruthy();
      const createBody = await createRes.json();
      createdUserId = createBody.data.id;

      // Reload list once so the seeded user appears in the UI table
      await page.reload();
      await WaitUtils.waitForHidden(adminUserPage.loader);

      // 3. Test UI sorting Ascending & Descending
      for (const order of directions) {
        const usernames = await adminUserPage.sortByUsername(order);
        AssertUtils.verifySorted(usernames, order);
      }
    } finally {
      // 4. Clean up via API so teardown is instant
      if (createdUserId && !page.isClosed()) {
        await page.request.delete('/web/index.php/api/v2/admin/users', {
          data: { ids: [createdUserId] },
        });
      }
    }
  });

  // =========================================================================
  // NEGATIVE SCENARIOS FOR SEARCH, EDIT & DELETE (TC08)
  // =========================================================================

  test('TC08 [Negative] - Search, Edit & Delete negative scenarios on newly created user', async ({
    adminUserPage,
    page,
  }) => {
    const existingUser = 'Admin';
    const user = await adminUserPage.addUser();

    try {
      // 1. [Search - Negative] Search non-existent username -> "No Records Found"
      const nonExistentUser = `ghost_${PlaywrightActions.generateRandom('abcdefghijklmnopqrstuvwxyz', 5)}`;
      await adminUserPage.verifyUserNotInList(nonExistentUser);

      // 2. [Edit - Negative] Duplicate username & password mismatch -> Cancel changes
      await adminUserPage.validateDuplicateEditAndMismatch(user, existingUser);
      await adminUserPage.verifyUserInList(user.username, user.role, user.status);

      // 3. [Delete - Negative] Click Delete -> "No, Cancel" -> User remains in list
      await adminUserPage.deleteUser(user.username, false);
      await adminUserPage.verifyUserInList(user.username, user.role, user.status);
    } finally {
      // Cleanup: Confirm delete if browser tab is still open
      if (!page.isClosed()) {
        await adminUserPage.deleteUser(user.username, true);
      }
    }
  });
});

// =========================================================================
// ADMIN JOB CATEGORIES MANAGEMENT (TC09 - TC13)
// =========================================================================

test.describe('OrangeHRM Admin Job Categories Management', () => {
  test.describe.configure({ mode: 'serial' });

  let jobAuthState: SavedAuthState;

  // 1. Logs in ONCE before Job Category tests and saves the session
  test.beforeAll(async ({ browser, baseURL }) => {
    const context = await browser.newContext({
      baseURL,
      storageState: undefined,
    });
    const page = await context.newPage();
    const loginPage = new LoginPage(page);

    const data = loginPage.getUserData();
    await loginPage.openWebsite('/');
    await loginPage.login(data.credentials.username, data.credentials.password);

    jobAuthState = await context.storageState();
    await context.close();
  });

  // 2. Reuses the saved session for TC09 - TC13
  test.use({
    storageState: async ({ }, use) => {
      await use(jobAuthState);
    },
  });

  // 3. Opens Admin > Job > Job Categories before each test
  test.beforeEach(async ({ jobCategoryPage }) => {
    await jobCategoryPage.navigate();
  });

  test('TC09 [Positive] - Add Job Category', async ({ jobCategoryPage, page }) => {
    let newJobCategory = '';
    try {
      newJobCategory = await jobCategoryPage.addJobCategory();
      await jobCategoryPage.verifyCategoryInList(newJobCategory);
    } finally {
      if (newJobCategory && !page.isClosed()) {
        await jobCategoryPage.deleteJobCategory(newJobCategory, true);
      }
    }
  });

  test('TC10 [Positive] - Edit newly created Job Category', async ({ jobCategoryPage, page }) => {
    // 1. Create a fresh job category for this test run
    let currentJobCategory = await jobCategoryPage.addJobCategory();
    await jobCategoryPage.verifyCategoryInList(currentJobCategory);

    try {
      // 2. Edit that newly created job category
      currentJobCategory = await jobCategoryPage.editJobCategory(currentJobCategory);
      await jobCategoryPage.verifyCategoryInList(currentJobCategory);
    } finally {
      if (currentJobCategory && !page.isClosed()) {
        await jobCategoryPage.deleteJobCategory(currentJobCategory, true);
      }
    }
  });

  test('TC11 [Positive] - Delete newly created Job Category', async ({ jobCategoryPage }) => {
    // 1. Create a fresh job category for this test run
    const newJobCategory = await jobCategoryPage.addJobCategory();
    await jobCategoryPage.verifyCategoryInList(newJobCategory);

    // 2. Delete that newly created job category
    await jobCategoryPage.deleteJobCategory(newJobCategory, true);
    await jobCategoryPage.verifyCategoryNotInList(newJobCategory);
  });

  test('TC12 [Positive] - Delete Multiple newly created Job Categories', async ({
    jobCategoryPage,
    page,
  }) => {
    const createdJobCategories: string[] = [];

    try {
      // 1. Create 3 fresh job categories for this test run
      for (let i = 0; i < 3; i++) {
        const jobCategory = await jobCategoryPage.addJobCategory();
        createdJobCategories.push(jobCategory);
        await jobCategoryPage.verifyCategoryInList(jobCategory);
      }
      // 2. Select and delete all 3 newly created job categories together
      await jobCategoryPage.deleteMultipleJobCategories(createdJobCategories, true);
      for (const jobCategory of createdJobCategories) {
        await jobCategoryPage.verifyCategoryNotInList(jobCategory);
      }
      createdJobCategories.length = 0;
    } finally {
      if (createdJobCategories.length > 0 && !page.isClosed()) {
        await jobCategoryPage.deleteMultipleJobCategories(createdJobCategories, true);
      }
    }
  });
  test('TC13 [Negative] - Mandatory and duplicate job category validation', async ({
    jobCategoryPage,
    page,
  }) => {
    const existingCategory = await jobCategoryPage.addJobCategory();
    try {
      await jobCategoryPage.validateRequiredAndDuplicate(existingCategory);
    } finally {
      if (existingCategory && !page.isClosed()) {
        await jobCategoryPage.deleteJobCategory(existingCategory, true);
      }
    }
  });
});