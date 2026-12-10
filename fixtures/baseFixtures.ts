import { test as playwrightTest, Page } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { AdminUsersPage } from '../pages/AdminUserPage';
import { JobCategoriesPage } from '../pages/JobCategoriesPage';

let sharedPage: Page;

type FrameworkFixtures = {
  adminUsersPage: AdminUsersPage;
  newUser: string;
  jobPage: JobCategoriesPage;
  newCategory: string;
};

export const test = playwrightTest.extend<FrameworkFixtures>({
  adminUsersPage: async ({}, use) => {
    const adminUsersPage = new AdminUsersPage(sharedPage);
    await adminUsersPage.openUsersPage();
    await use(adminUsersPage);
  },

  newUser: async ({ adminUsersPage }, use) => {
    const username = await adminUsersPage.createNewUser();
    await use(username);
    await adminUsersPage.confirmDeleteUser(username);
  },

  jobPage: async ({}, use) => {
    const jobPage = new JobCategoriesPage(sharedPage);
    await jobPage.openPage();
    await use(jobPage);
  },

  newCategory: async ({ jobPage }, use) => {
    const categoryName = await jobPage.createCategory();
    await use(categoryName);
    await jobPage.deleteCategory(categoryName);
  },
});

test.beforeAll(async ({ browser }) => {
  if (!sharedPage || sharedPage.isClosed()) {
    const context = await browser.newContext();
    sharedPage = await context.newPage();
    const loginPage = new LoginPage(sharedPage);
    const dashboardPage = new DashboardPage(sharedPage);
    const { credentials } = loginPage.getTestData();

    await loginPage.openLoginPage();
    await loginPage.loginToApp(credentials.username, credentials.password);
    await dashboardPage.openAdminModule();
  }
});

export { expect } from '@playwright/test';