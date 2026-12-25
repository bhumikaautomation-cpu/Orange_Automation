import { Actions } from "../utils/Actions";

export class DashboardPage extends Actions {
  headerTitle = this.findLocator(
    "headerTitle",
    this.getTestData().headings.dashboard,
  );
  adminLink = this.findLocator("link", this.getTestData().menus.admin);

  async verifyDashboardLoaded() {
    await this.verifyPageLoaded(this.headerTitle);
  }

  async openDashboardPage() {
    const { urls } = this.getTestData();
    if (!this.waitUtils.hasUrlPart(urls.dashboard)) {
      await this.openPath(urls.dashboard);
      await this.verifyDashboardLoaded();
    }
  }

  async openAdminModule() {
    await this.clickElement(this.adminLink);
    await this.waitUtils.waitForUrlContains(this.getTestData().urls.admin);
  }
}
