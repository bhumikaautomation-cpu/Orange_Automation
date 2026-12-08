import { Page } from '@playwright/test';
import { Actions } from '../utils/Actions';
import { AssertUtils } from '../utils/AssertUtils';
import { DashboardPage } from './DashboardPage';

export class LoginPage extends Actions {
  dashboardPage = new DashboardPage(this.page);
  usernameInput = this.page.locator('input[name="username"]');
  passwordInput = this.page.locator('input[name="password"]');
  loginButton = this.page.locator('button[type="submit"]');

  constructor(page: Page) {
    super(page);
  }

  async openLoginPage() {
    const { loginUrl } = this.getTestData();
    await this.openUrl(loginUrl);
    await AssertUtils.verifyVisible(this.usernameInput);
  }

  async enterUsername(username: string) {
    await this.enterText(this.usernameInput, username);
  }

  async enterPassword(password: string) {
    await this.enterText(this.passwordInput, password);
  }

  async clickLoginButton() {
    await this.clickElement(this.loginButton);
  }

  async loginToApp(username: string, password: string) {
    await this.enterUsername(username);
    await this.enterPassword(password);
    await this.clickLoginButton();
    await this.waitUtils.waitForUrlContains('/dashboard/index');
    await this.dashboardPage.verifyDashboardLoaded();
  }
}