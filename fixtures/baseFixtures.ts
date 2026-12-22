import { test as playwrightTest, Page, Browser } from "@playwright/test";
import { LoginPage } from "../pages/LoginPage";
import { AdminUsersPage } from "../pages/AdminUsersPage";
import { JobCategoriesPage } from "../pages/JobCategoriesPage";

let sharedPage: Page;

type FrameworkFixtures = {
  adminUsersPage: AdminUsersPage;
  newUser: string;
  newUsers: string[];
  jobCategoriesPage: JobCategoriesPage;
  newCategory: string;
  newCategories: string[];
};

export const test = playwrightTest.extend<FrameworkFixtures>({
  browser: [
    async ({ playwright, headless }, use) => {
      let browser: Browser;
      try {
        browser = await playwright.chromium.launch({
          channel: "chrome",
          headless,
        });
      } catch {
        browser = await playwright.firefox.launch({ headless });
      }
      await use(browser);
      await browser.close();
    },
    { scope: "worker" },
  ],

  adminUsersPage: async ({}, use) => {
    const adminUsersPage = new AdminUsersPage(sharedPage);
    await adminUsersPage.openUsersPage();
    await use(adminUsersPage);
  },

  newUser: async ({ adminUsersPage }, use) => {
    const created = await adminUsersPage.createUserRecordViaApi();
    try {
      await use(created.username);
    } finally {
      await adminUsersPage.apiDelete("/web/index.php/api/v2/admin/users", [
        created.id,
      ]);
    }
  },

  newUsers: async ({ adminUsersPage }, use) => {
    const { userSuffixes } = adminUsersPage.getTestData();
    const sharedUsername = adminUsersPage.generateValue("username");
    const first = await adminUsersPage.createUserRecordViaApi(
      `${sharedUsername}_${userSuffixes.first}`,
    );
    const second = await adminUsersPage.createUserRecordViaApi(
      `${sharedUsername}_${userSuffixes.second}`,
    );
    try {
      await use([first.username, second.username]);
    } finally {
      await adminUsersPage.apiDelete("/web/index.php/api/v2/admin/users", [
        first.id,
        second.id,
      ]);
    }
  },

  jobCategoriesPage: async ({}, use) => {
    const jobCategoriesPage = new JobCategoriesPage(sharedPage);
    await jobCategoriesPage.openJobCategoriesPage();
    await use(jobCategoriesPage);
  },

  newCategory: async ({ jobCategoriesPage }, use) => {
    const created = await jobCategoriesPage.createCategoryRecordViaApi();
    await sharedPage.reload();
    try {
      await use(created.name);
    } finally {
      await jobCategoriesPage.apiDelete(
        "/web/index.php/api/v2/admin/job-categories",
        [created.id],
      );
    }
  },

  newCategories: async ({ jobCategoriesPage }, use) => {
    const first = await jobCategoriesPage.createCategoryRecordViaApi();
    const second = await jobCategoriesPage.createCategoryRecordViaApi();
    await sharedPage.reload();
    try {
      await use([first.name, second.name]);
    } finally {
      await jobCategoriesPage.apiDelete(
        "/web/index.php/api/v2/admin/job-categories",
        [first.id, second.id],
      );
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
