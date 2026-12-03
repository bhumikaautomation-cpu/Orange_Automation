import { test as base, BrowserContext, Page } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { AdminUserPage } from '../pages/AdminUserPage';
import { JobCategoryPage } from '../pages/JobCategoryPage';

type WorkerFixtures = {
  sharedContext: BrowserContext;
  sharedPage: Page;
};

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
  },

  loginPage: async ({ sharedPage }, use) => {
    await use(new LoginPage(sharedPage));
  },

  adminUserPage: async ({ sharedPage }, use) => {
    const adminUserPage = new AdminUserPage(sharedPage);
    await adminUserPage.ensureOnListPage();
    await use(adminUserPage);
  },

  jobCategoryPage: async ({ sharedPage }, use) => {
    const jobCategoryPage = new JobCategoryPage(sharedPage);
    await jobCategoryPage.ensureOnListPage();
    await use(jobCategoryPage);
  },
});

export { expect } from '@playwright/test';