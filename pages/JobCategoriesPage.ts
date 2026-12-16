import { Page } from '@playwright/test';
import { CommonPage } from './CommonPage';

export class JobCategoriesPage extends CommonPage {
  jobMenu = this.page.locator('header').getByText('Job', { exact: true });
  jobCategoriesItem = this.page.getByRole('menuitem', { name: 'Job Categories', exact: true });
  nameInput = this.inputByLabel('Name');

  constructor(page: Page) {
    super(page);
  }

  async openPage() {
    if (!this.page.url().includes('/admin/jobCategory')) {
      if (!this.page.url().includes('/admin/')) {
        await this.dashboard.openAdminModule();
        await this.waitForTableReady();
      }
      await this.clickElement(this.jobMenu);
      await this.clickElement(this.jobCategoriesItem);
    }
    await this.waitForTableReady();
  }

  createDynamicName() {
    return `QAJobCategory@${this.generateRandomText()}`;
  }

  async enterName(name: string) {
    await this.enterText(this.nameInput, name);
  }

  async createCategory(name = this.createDynamicName()) {
    await this.openPage();
    await this.clickAddButton();
    await this.enterName(name);
    await this.saveAndReturnToList();
    return name;
  }

  async openEdit(name: string) {
    await this.openPage();
    await this.clickElement(this.editIcon(name));
    await this.waitUtils.waitUntilHidden(this.loadingSpinner);
    await this.waitUtils.waitForInputValue(this.nameInput, name);
  }

  async editCategory(oldName: string) {
    const newName = this.createDynamicName();
    await this.openEdit(oldName);
    await this.enterName(newName);
    await this.saveAndReturnToList();
    return newName;
  }

  async cancelEdit(oldName: string) {
    const unsavedName = this.createDynamicName();
    await this.openEdit(oldName);
    await this.enterName(unsavedName);
    await this.clickCancelButton();
    return unsavedName;
  }

  async deleteCategory(name: string) {
    await this.openPage();
    await this.deleteRecord(name);
  }

  async cancelDelete(name: string) {
    await this.openPage();
    await this.cancelDeleteRecord(name);
  }

  async deleteMultiple(names: string[]) {
    await this.openPage();
    await this.deleteMultipleRecords(names);
  }

  async verifyExists(name: string) {
    await this.openPage();
    await this.verifyRecordExists(name);
  }

  async verifyNotExists(name: string) {
    await this.openPage();
    await this.verifyRecordNotExists(name);
  }

  async verifyRequiredError() {
    const { messages } = this.getTestData();
    await this.clickSaveButton();
    await this.verifyFieldValidationError('Name', messages.required);
    await this.clickCancelButton();
  }

  async verifyMaxLengthError() {
    const { messages } = this.getTestData();
    await this.enterName(`QAJobCategory@${'a'.repeat(40)}`);
    await this.clickSaveButton();
    await this.verifyFieldValidationError('Name', messages.max50Chars);
    await this.clickCancelButton();
  }

  async verifyDuplicateError(existingName: string) {
    const { messages } = this.getTestData();
    await this.enterName(existingName);
    await this.clickSaveButton();
    await this.verifyFieldValidationError('Name', messages.duplicateJobCategory);
    await this.clickCancelButton();
  }
}