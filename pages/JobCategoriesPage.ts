import { CommonPage } from "./CommonPage";

export class JobCategoriesPage extends CommonPage {
  async openJobCategoriesPage() {
    await this.openPageByUrl("jobCategories");
  }

  async createExactLengthCategory(length: number) {
    return await this.createTextWithLength(
      await this.generateRandomText("jobCategory"),
      length,
    );
  }

  async createCategory(name?: string) {
    const categoryName =
      name ?? (await this.generateRandomText("jobCategory"));
    return await this.addRecord("name", categoryName);
  }


  async openEditCategoryForm(name: string) {
    await this.openJobCategoriesPage();
    await this.openEditRecord(name, "name");
  }

  async editCategory(oldName: string) {
    await this.openJobCategoriesPage();
    return await this.editRecord(oldName, "name", "jobCategory", (newName) =>
      this.enterField("name", newName),
    );
  }

  async cancelAddCategory() {
    await this.openJobCategoriesPage();
    return await this.cancelAddRecord("jobCategory", (draftName) =>
      this.enterField("name", draftName),
    );
  }

  async cancelEditCategory(oldName: string) {
    await this.openJobCategoriesPage();
    return await this.cancelEditRecord(
      oldName,
      "name",
      "jobCategory",
      (draftName) => this.enterField("name", draftName),
    );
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
    await this.openJobCategoriesPage();
    await this.cancelDeleteRecord(name);
  }

  async deleteMultipleCategories(names: string[]) {
    await this.openJobCategoriesPage();
    await this.deleteMultipleRecords(names);
  }

  async cancelDeleteMultipleCategories(names: string[]) {
    await this.openJobCategoriesPage();
    await this.cancelDeleteMultipleRecords(names);
  }

  async verifyCategoryExistsInTable(name: string) {
    await this.openJobCategoriesPage();
    await this.verifyRecordExists(name);
  }

  async verifyCategoryNotInTable(name: string) {
    await this.openJobCategoriesPage();
    await this.verifyRecordNotExists(name);
  }
}
