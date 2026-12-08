import { test as playwrightTest, Page } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
<<<<<<< HEAD
import { AdminUserPage } from '../pages/AdminUserPage';
import { JobCategoryPage } from '../pages/JobCategoryPage';
=======
import { DashboardPage } from '../pages/DashboardPage';
import { AdminUsersPage } from '../pages/AdminUserPage';
>>>>>>> origin/test/admin-search-edit-delete-user

let sharedPage: Page;

type FrameworkFixtures = {
  adminUsersPage: AdminUsersPage;
  newUser: string;
};

<<<<<<< HEAD
type TestFixtures = {
  loginPage: LoginPage;
  adminUserPage: AdminUserPage;
  jobCategoryPage: JobCategoryPage;
};

export const test = base.extend<TestFixtures, WorkerFixtures>({
  sharedContext: [
    async ({ browser }, use, workerInfo) => {
      const context = await browser.newContext({
        baseURL: workerInfo.project.use.baseURL,
      });
      await use(context);
      await context.close();
    },
    { scope: 'worker' },
  ],

  sharedPage: [
    async ({ sharedContext }, use) => {
      const page = await sharedContext.newPage();
      const loginPage = new LoginPage(page);
      const data = loginPage.getUserData();
      await loginPage.open();
      await loginPage.login(data.credentials.username, data.credentials.password);
      await use(page);
    },
    { scope: 'worker' },
  ],

  page: async ({ sharedPage }, use) => {
    await use(sharedPage);
=======
export const test = playwrightTest.extend<FrameworkFixtures>({
  adminUsersPage: async ({}: {}, use) => {
    const adminUsersPage = new AdminUsersPage(sharedPage);
    await adminUsersPage.openUsersPage();
    await use(adminUsersPage);
>>>>>>> origin/test/admin-search-edit-delete-user
  },

  newUser: async ({ adminUsersPage }, use) => {
    const username = await adminUsersPage.createNewUser();
    await use(username);
    await adminUsersPage.confirmDeleteUser(username);
  },

  jobCategoryPage: async ({ sharedPage }, use) => {
    const jobCategoryPage = new JobCategoryPage(sharedPage);
    await jobCategoryPage.ensureOnListPage();
    await use(jobCategoryPage);
  },
});

test.beforeAll(async ({ browser }) => {
  sharedPage = await browser.newPage();
  const loginPage = new LoginPage(sharedPage);
  const dashboardPage = new DashboardPage(sharedPage);
  const { credentials } = loginPage.getTestData();

  await loginPage.openLoginPage();
  await loginPage.loginToApp(credentials.username, credentials.password);
  await dashboardPage.openAdminModule();
});

test.afterAll(async () => {
  await sharedPage.close();
});

export { expect } from '@playwright/test';