import { Page } from '@playwright/test';
import { Actions } from '../utils/Actions';
import { AssertUtils } from '../utils/AssertUtils';

export class DashboardPage extends Actions {
  headerTitle = this.page.locator('header').getByRole('heading', { level: 6 });
  dashboardTab = this.page.getByRole('link', { name: 'Dashboard', exact: true });
  adminTab = this.page.getByRole('link', { name: 'Admin', exact: true });

  constructor(page: Page) {
    super(page);
  }

  async verifyDashboardLoaded() {
    await AssertUtils.verifyExactText(this.headerTitle, 'Dashboard');
  }

  async openDashboardPage() {
    if (!this.page.url().includes('/dashboard/index')) {
      await this.clickElement(this.dashboardTab);
      await this.waitUtils.waitForUrlContains('/dashboard/index');
      await this.verifyDashboardLoaded();
    }
  }

  async openAdminModule() {
    await this.clickElement(this.adminTab);
    await this.waitUtils.waitForUrlContains('/admin/');
  }
}