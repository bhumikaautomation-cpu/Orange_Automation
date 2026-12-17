import { Page } from '@playwright/test';
import { Actions } from '../utils/Actions';
import { AssertUtils } from '../utils/AssertUtils';
import { DashboardPage } from './DashboardPage';

export class LoginPage extends Actions {
  dashboardPage = new DashboardPage(this.page);
  loginForm = this.page.locator('form');
  usernameInput = this.loginForm.getByPlaceholder('Username');
  passwordInput = this.loginForm.getByPlaceholder('Password');
  loginButton = this.loginForm.getByRole('button', { name: 'Login', exact: true });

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