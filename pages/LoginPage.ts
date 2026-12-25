import { Actions } from "../utils/Actions";
import { AssertUtils } from "../utils/AssertUtils";
import { DashboardPage } from "./DashboardPage";

export class LoginPage extends Actions {
  dashboardPage = new DashboardPage(this.page);
  usernameInput = this.findLocator(
    "placeholder",
    this.getTestData().fields.username,
  );
  passwordInput = this.findLocator(
    "placeholder",
    this.getTestData().fields.password,
  );
  loginButton = this.findLocator("button", this.getTestData().buttons.login);

  async openLoginPage() {
    const { loginUrl } = this.getTestData();
    await this.openUrl(loginUrl);
    await AssertUtils.verifyVisible(this.usernameInput);
  }

  async loginToApp(username: string, password: string) {
    const { urls } = this.getTestData();
    await this.enterText(this.usernameInput, username);
    await this.enterText(this.passwordInput, password);
    await this.clickElement(this.loginButton);
    await this.waitUtils.waitForUrlContains(urls.dashboard);
    await this.dashboardPage.verifyDashboardLoaded();
  }
}
