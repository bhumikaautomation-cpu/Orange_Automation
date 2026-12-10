import { Page } from '@playwright/test';
import { Actions } from '../utils/Actions';
import { AssertUtils } from '../utils/AssertUtils';

type ButtonName = 'Add' | 'Save' | 'Cancel' | 'Yes, Delete' | 'No, Cancel' | 'Delete Selected';

export class JobCategoriesPage extends Actions {
  spinner = this.page.locator('.oxd-loading-spinner');

  nameGroup = this.page.locator('.oxd-input-group').filter({
    has: this.page.locator('label').getByText('Name', { exact: true }),
  });
  nameInput = this.nameGroup.locator('input');
  nameError = this.nameGroup.locator('.oxd-input-field-error-message');
  buttonByName = (name: ButtonName) => this.page.getByRole('button', { name });

  table = this.page.locator('.oxd-table');
  rows = this.table.locator('.oxd-table-body .oxd-table-card');
  rowByName = (name: string) =>
    this.rows.filter({
      has: this.page.locator('[role="cell"]').getByText(name, { exact: true }),
    });
  rowCheckbox = (name: string) => this.rowByName(name).locator('.oxd-checkbox-input');
  editIcon = (name: string) => this.rowByName(name).locator('.bi-pencil-fill');
  deleteIcon = (name: string) => this.rowByName(name).locator('.bi-trash');

  constructor(page: Page) {
    super(page);
  }

  async waitForTable() {
    await this.waitUtils.waitUntilHidden(this.spinner);
    await this.waitUtils.waitUntilVisible(this.table);
  }

  async openPage() {
    if (!this.page.url().includes('/admin/jobCategory')) {
      const { loginUrl } = this.getTestData();
      const jobCategoryUrl = loginUrl.replace('/auth/login', '/admin/jobCategory');
      await this.openUrl(jobCategoryUrl);
      await this.waitForTable();
    }
  }

  createDynamicName() {
    return `QAJobCategory@${this.generateRandomText()}`;
  }

  async clickAdd() {
    await this.clickElement(this.buttonByName('Add'));
    await this.waitUtils.waitUntilHidden(this.spinner);
  }

  async enterName(name: string) {
    await this.enterText(this.nameInput, name);
  }

  async clickSave() {
    await this.clickElement(this.buttonByName('Save'));
  }

  async clickCancel() {
    await this.clickElement(this.buttonByName('Cancel'));
    await this.waitUtils.waitUntilHidden(this.spinner);
    await this.waitForTable();
  }

  async saveAndReturn() {
    await this.clickSave();
    await this.waitForTable();
  }

  async createCategory(name = this.createDynamicName()) {
    await this.openPage();
    await this.clickAdd();
    await this.enterName(name);
    await this.saveAndReturn();
    return name;
  }

  async openEdit(name: string) {
    await this.openPage();
    await this.clickElement(this.editIcon(name));
    await this.waitUtils.waitUntilHidden(this.spinner);
    await this.waitUtils.waitForInputValue(this.nameInput, name);
  }

  async editCategory(oldName: string) {
    const newName = this.createDynamicName();
    await this.openEdit(oldName);
    await this.enterName(newName);
    await this.saveAndReturn();
    return newName;
  }

  async cancelEdit(oldName: string) {
    const unsavedName = this.createDynamicName();
    await this.openEdit(oldName);
    await this.enterName(unsavedName);
    await this.clickCancel();
    return unsavedName;
  }

  async deleteCategory(name: string) {
    await this.openPage();
    await this.clickElement(this.deleteIcon(name));
    await this.clickElement(this.buttonByName('Yes, Delete'));
    await this.waitForTable();
  }

  async cancelDelete(name: string) {
    await this.openPage();
    await this.clickElement(this.deleteIcon(name));
    await this.clickElement(this.buttonByName('No, Cancel'));
  }

  async deleteMultiple(names: string[]) {
    await this.openPage();
    for (const name of names) {
      await this.clickElement(this.rowCheckbox(name));
    }
    await this.clickElement(this.buttonByName('Delete Selected'));
    await this.clickElement(this.buttonByName('Yes, Delete'));
    await this.waitForTable();
  }

  async verifyExists(name: string) {
    await this.openPage();
    await AssertUtils.verifyVisible(this.rowByName(name));
  }

  async verifyNotExists(name: string) {
    await this.openPage();
    await this.waitUtils.waitUntilHidden(this.rowByName(name));
  }

  async verifyError(message: string) {
    await AssertUtils.verifyContainsText(this.nameError, message);
  }

  async verifyRequiredError() {
    const { messages } = this.getTestData();
    await this.clickSave();
    await this.verifyError(messages.required);
    await this.clickCancel();
  }

  async verifyMaxLengthError() {
    const { messages } = this.getTestData();
    await this.enterName(`QAJobCategory@${'a'.repeat(40)}`);
    await this.clickSave();
    await this.verifyError(messages.max50Chars);
    await this.clickCancel();
  }

  async verifyDuplicateError(existingName: string) {
    const { messages } = this.getTestData();
    await this.enterName(existingName);
    await this.clickSave();
    await this.verifyError(messages.duplicateJobCategory);
    await this.clickCancel();
  }
}