import { Actions } from "../utils/Actions";
import { AssertUtils } from "../utils/AssertUtils";

export class DashboardPage extends Actions {
  headerTitle = this.findLocator(
    "headerTitle",
    this.getTestData().headings.dashboard,
  );
  adminLink = this.findLocator("link", this.getTestData().menus.admin);

  async verifyDashboardLoaded() {
    await AssertUtils.verifyVisible(this.headerTitle);
  }

  async openDashboardPage() {
    const { urls } = this.getTestData();
    if (!this.page.url().includes(urls.dashboard)) {
      await this.openPath(urls.dashboard);
      await this.verifyDashboardLoaded();
    }
  }

  async openAdminModule() {
    await this.clickElement(this.adminLink);
    await this.waitUtils.waitForUrlContains(this.getTestData().urls.admin);
  }
}
