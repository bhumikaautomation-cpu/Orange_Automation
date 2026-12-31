import { test as playwrightTest, Page } from "@playwright/test";
import { LoginPage } from "../pages/LoginPage";
import { AdminUsersPage } from "../pages/AdminUsersPage";
import { JobCategoriesPage } from "../pages/JobCategoriesPage";

let sharedPage: Page;

type FrameworkFixtures = {
  adminUsersPage: AdminUsersPage;
  newUser: string;
  newUsers: string[];
  jobCategoriesPage: JobCategoriesPage;
  categoryRecords: (requestedCount?: number) => Promise<string[]>;
};

export const test = playwrightTest.extend<FrameworkFixtures>({
  adminUsersPage: async ({}, use) => {
    const adminUsersPage = new AdminUsersPage(sharedPage);
    await adminUsersPage.openUsersPage();
    await use(adminUsersPage);
  },

  newUser: async ({ adminUsersPage }, use) => {
    const apiEndpoints = adminUsersPage.getTestData().api;
    const createdUser = await adminUsersPage.createUserRecordViaApi();
    try {
      await use(createdUser.username);
    } finally {
      await adminUsersPage.apiDelete(apiEndpoints.users, [createdUser.id]);
    }
  },

  newUsers: async ({ adminUsersPage }, use) => {
    const testData = adminUsersPage.getTestData();
    const sharedToken = await adminUsersPage.generateRandomText();
    const separator = testData.inputs.usernameSeparator;

    const firstUser = await adminUsersPage.createUserRecordViaApi(
      `${testData.userSuffixes.first}${separator}${sharedToken}`,
    );
    const secondUser = await adminUsersPage.createUserRecordViaApi(
      `${testData.userSuffixes.second}${separator}${sharedToken}`,
    );
    const thirdUser = await adminUsersPage.createUserRecordViaApi(
      `${testData.userSuffixes.special}${separator}${sharedToken}`,
    );

    try {
      await use([firstUser.username, secondUser.username, thirdUser.username]);
    } finally {
      await adminUsersPage.apiDelete(testData.api.users, [
        firstUser.id,
        secondUser.id,
        thirdUser.id,
      ]);
    }
  },

  jobCategoriesPage: async ({}, use) => {
    const jobCategoriesPage = new JobCategoriesPage(sharedPage);
    await jobCategoriesPage.openJobCategoriesPage();
    await use(jobCategoriesPage);
  },

  categoryRecords: async ({ jobCategoriesPage }, use) => {
    const createdCategoryIds: (number | undefined)[] = [];
    const createCategories = async (requestedCount = 1) => {
      const createdCategoryNames: string[] = [];
      for (let itemNumber = 0; itemNumber < requestedCount; itemNumber += 1) {
        const createdCategory =
          await jobCategoriesPage.createCategoryRecordViaApi();
        createdCategoryIds.push(createdCategory.id);
        createdCategoryNames.push(createdCategory.name);
      }
      await jobCategoriesPage.reloadAndWaitForTable("jobCategories");
      return createdCategoryNames;
    };

    try {
      await use(createCategories);
    } finally {
      const apiEndpoints = jobCategoriesPage.getTestData().api;
      await jobCategoriesPage.apiDelete(
        apiEndpoints.jobCategories,
        createdCategoryIds,
      );
    }
  },
});

test.beforeAll(async ({ browser }) => {
  if (!sharedPage || sharedPage.isClosed()) {
    const browserContext = await browser.newContext();
    sharedPage = await browserContext.newPage();
    const loginPage = new LoginPage(sharedPage);
    const loginCredentials = loginPage.getTestData().credentials;

    await loginPage.openLoginPage();
    await loginPage.loginToApp(
      loginCredentials.username,
      loginCredentials.password,
    );
  }
});