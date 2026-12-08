import { Page } from '@playwright/test';
import { Actions } from '../utils/Actions';
import { AssertUtils } from '../utils/AssertUtils';

export class DashboardPage extends Actions {
  headerTitle = this.page.locator('.oxd-topbar-header-breadcrumb h6');
  adminTab = this.page.getByRole('link', { name: 'Admin', exact: true });

  constructor(page: Page) {
    super(page);
  }

  async verifyDashboardLoaded() {
    await AssertUtils.verifyExactText(this.headerTitle, 'Dashboard');
  }

  async openAdminModule() {
    await this.clickElement(this.adminTab);
  }
}