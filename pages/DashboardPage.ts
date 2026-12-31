import { Actions } from "../utils/Actions";

export class DashboardPage extends Actions {
  headerTitle = this.findLocator(
    "headerTitle",
    this.getTestData().headings.dashboard,
  );
  adminLink = this.findLocator("link", this.getTestData().menus.admin);

  async verifyDashboardLoaded() {
    await this.verifyPageLoaded(await this.headerTitle);
  }

  async openDashboardPage() {
    const { urls } = this.getTestData();
    if (!(await this.waitUtils.hasUrlPart(urls.dashboard))) {
      await this.openPath(urls.dashboard);
      await this.verifyDashboardLoaded();
    }
  }

  async openAdminModule() {
    await this.clickElement(await this.adminLink);
    await this.waitUtils.waitForUrlContains(this.getTestData().urls.admin);
  }
}