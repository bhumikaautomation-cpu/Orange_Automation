import { CommonPage } from "./CommonPage";
import { AssertUtils } from "../utils/AssertUtils";

export class JobCategoriesPage extends CommonPage {
  async openJobCategoriesPage() {
    await this.openPageByUrl("jobCategories");
  }

  async submitCategory(name: string) {
    await this.enterField("name", name);
    await this.saveAndReturnToList();
  }

  async createCategory(name = this.generateValue("jobCategory")) {
    await this.openJobCategoriesPage();
    await this.clickAddButton();
    await this.submitCategory(name);
    return name;
  }

  async openEditCategoryForm(name: string) {
    await this.openJobCategoriesPage();
    await this.openEditRecord(name, "name");
  }

  async editCategory(oldName: string) {
    const newName = this.generateValue("jobCategory");
    await this.openEditCategoryForm(oldName);
    await this.submitCategory(newName);
    return newName;
  }

  async cancelAddCategory() {
    const unsavedName = this.generateValue("jobCategory");
    await this.openJobCategoriesPage();
    await this.clickAddButton();
    await this.enterField("name", unsavedName);
    await this.clickCancelButton();
    return unsavedName;
  }

  async cancelEditCategory(oldName: string) {
    const unsavedName = this.generateValue("jobCategory");
    await this.openEditCategoryForm(oldName);
    await this.enterField("name", unsavedName);
    await this.clickCancelButton();
    return unsavedName;
  }

  async openDeleteCategoryModal(name: string) {
    await this.openJobCategoriesPage();
    await this.clickDeleteIcon(name);
  }

  async deleteCategory(name: string) {
    await this.openJobCategoriesPage();
    await this.deleteRecordIfExists(name);
  }

  async cancelDeleteCategory(name: string) {
    await this.openDeleteCategoryModal(name);
    await this.clickCancelDelete();
  }

  async deleteMultipleCategories(names: string[]) {
    await this.openJobCategoriesPage();
    await this.deleteMultipleRecords(names);
  }

  async verifyCategoryExistsInTable(name: string) {
    await this.openJobCategoriesPage();
    await AssertUtils.verifyVisible(this.rowByText(name));
  }

  async verifyCategoryNotInTable(name: string) {
    await this.openJobCategoriesPage();
    await this.waitUtils.waitUntilHidden(this.rowByText(name));
  }
}
