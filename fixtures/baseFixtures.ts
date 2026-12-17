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
  newCategories: string[];
};

export const test = playwrightTest.extend<FrameworkFixtures>({
  adminUsersPage: async ({ }, use) => {
    const adminUsersPage = new AdminUsersPage(sharedPage);
    if (await adminUsersPage.confirmDialog.isVisible()) {
      await adminUsersPage.clickCancelDelete();
    }
    await adminUsersPage.openUsersPage();
    await use(adminUsersPage);
  },

  newUser: async ({ adminUsersPage }, use) => {
    let username: string | undefined;
    try {
      username = await adminUsersPage.createNewUser();
      await use(username);
    } finally {
      if (username) {
        await adminUsersPage.confirmDeleteUser(username);
      }
    }
  },

  jobPage: async ({ }, use) => {
    const jobPage = new JobCategoriesPage(sharedPage);
    if (await jobPage.confirmDialog.isVisible()) {
      await jobPage.clickCancelDelete();
    }
    if (await jobPage.buttonByName('Cancel').isVisible()) {
      await jobPage.clickCancelButton();
    }
    await jobPage.openPage();
    await use(jobPage);
  },

  newCategory: async ({ jobPage }, use) => {
    let categoryName: string | undefined;
    try {
      categoryName = await jobPage.createCategory();
      await use(categoryName);
    } finally {
      if (categoryName) {
        await jobPage.deleteCategory(categoryName);
      }
    }
  },

  newCategories: async ({ jobPage }, use) => {
    const categories: string[] = [];
    try {
      categories.push(await jobPage.createCategory());
      categories.push(await jobPage.createCategory());
      await use(categories);
    } finally {
      for (const name of categories) {
        await jobPage.deleteCategory(name);
      }
    }
  },
});

test.beforeAll(async ({ browser }) => {
  if (!sharedPage || sharedPage.isClosed()) {
    const context = await browser.newContext();
    sharedPage = await context.newPage();
    const loginPage = new LoginPage(sharedPage);
    const { credentials } = loginPage.getTestData();

    await loginPage.openLoginPage();
    await loginPage.loginToApp(credentials.username, credentials.password);
  }
});

test.afterAll(async () => {
  if (sharedPage && !sharedPage.isClosed()) {
    const dashboardPage = new DashboardPage(sharedPage);
    await dashboardPage.openDashboardPage();
  }
});

export { expect } from '@playwright/test';