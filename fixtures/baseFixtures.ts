import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { AdminUserPage } from '../pages/AdminUserPage';
import { JobCategoryPage } from '../pages/JobCategoryPage';

export const test = base.extend<{
  loginPage: LoginPage;
  adminUserPage: AdminUserPage;
  jobCategoryPage: JobCategoryPage;
}>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  adminUserPage: async ({ page }, use) => use(new AdminUserPage(page)),
  jobCategoryPage: async ({ page }, use) => use(new JobCategoryPage(page)),
});

export { expect } from '@playwright/test';
