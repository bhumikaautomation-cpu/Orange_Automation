import { test as playwrightTest, Page } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { AdminUsersPage } from '../pages/AdminUserPage';
import { JobCategoriesPage } from '../pages/JobCategoriesPage';
import { JobTitlesPage } from '../pages/JobTitlesPage';

let sharedPage: Page;

type FrameworkFixtures = {
  adminUsersPage: AdminUsersPage;
  newUser: string;
  jobPage: JobCategoriesPage;
  newCategory: string;
  newCategories: string[];
  jobTitlesPage: JobTitlesPage;
  newJobTitle: string;
  newJobTitles: string[];
};

export const test = playwrightTest.extend<FrameworkFixtures>({
  adminUsersPage: async ({}, use) => {
    const adminUsersPage = new AdminUsersPage(sharedPage);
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

  jobPage: async ({}, use) => {
    const jobPage = new JobCategoriesPage(sharedPage);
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

  jobTitlesPage: async ({}, use) => {
    const jobTitlesPage = new JobTitlesPage(sharedPage);
    await jobTitlesPage.openPage();
    await use(jobTitlesPage);
  },

  newJobTitle: async ({ jobTitlesPage }, use) => {
    let title: string | undefined;
    try {
      title = await jobTitlesPage.createJobTitle();
      await use(title);
    } finally {
      if (title) {
        await jobTitlesPage.deleteJobTitle(title);
      }
    }
  },

  newJobTitles: async ({ jobTitlesPage }, use) => {
    const titles: string[] = [];
    try {
      titles.push(await jobTitlesPage.createJobTitle());
      titles.push(await jobTitlesPage.createJobTitle());
      await use(titles);
    } finally {
      for (const title of titles) {
        await jobTitlesPage.deleteJobTitle(title);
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