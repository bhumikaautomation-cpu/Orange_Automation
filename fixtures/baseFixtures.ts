import { test as playwrightTest, Page } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { AdminUsersPage } from '../pages/AdminUserPage';

let sharedPage: Page;

type FrameworkFixtures = {
  adminUsersPage: AdminUsersPage;
  newUser: string;
};

export const test = playwrightTest.extend<FrameworkFixtures>({
  adminUsersPage: async ({}: {}, use) => {
    const adminUsersPage = new AdminUsersPage(sharedPage);
    await adminUsersPage.openUsersPage();
    await use(adminUsersPage);
  },

  newUser: async ({ adminUsersPage }, use) => {
    const username = await adminUsersPage.createNewUser();
    await use(username);
    await adminUsersPage.confirmDeleteUser(username);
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