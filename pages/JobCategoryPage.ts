import { Page, expect } from '@playwright/test';
import { PlaywrightActions } from '../utils/Actions';
import { AssertUtils } from '../utils/AssertUtils';
import { WaitUtils } from '../utils/waitUtils';

export class JobCategoryPage extends PlaywrightActions {
  loader = this.page.locator('.oxd-loading-spinner');
  adminLink = this.page.getByRole('navigation').getByRole('link', { name: 'Admin', exact: true });
  jobTopNav = this.page.locator('.oxd-topbar-body-nav-tab').filter({ hasText: 'Job' });
  jobCategoriesMenuItem = this.page.getByRole('menuitem', { name: 'Job Categories', exact: true });

  fieldContainer = (labelText: string) =>
    this.page.locator('.oxd-input-group').filter({
      has: this.page.locator('label', { hasText: new RegExp(`^${labelText}$`) }),
    });
  inputByLabel = (labelText: string) => this.fieldContainer(labelText).locator('input');
  fieldError = (labelText: string) => this.fieldContainer(labelText).locator('.oxd-input-field-error-message');

  categoryRow = (categoryName: string) =>
    this.tableRows.filter({
      has: this.page.locator('[role="cell"]', { hasText: new RegExp(`^${categoryName}$`) }),
    });
  rowCheckbox = (categoryName: string) => this.categoryRow(categoryName).locator('.oxd-checkbox-input');
  editRowBtn = (categoryName: string) => this.categoryRow(categoryName).locator('.bi-pencil-fill');
  deleteRowBtn = (categoryName: string) => this.categoryRow(categoryName).locator('.bi-trash');

  addBtn = this.page.getByRole('button', { name: 'Add' });
  deleteSelectedBtn = this.page.getByRole('button', { name: 'Delete Selected' });
  categoriesTable = this.page.locator('.oxd-table');
  tableBody = this.categoriesTable.locator('.oxd-table-body');
  tableRows = this.tableBody.getByRole('row');
  noRecordsLabel = this.page.locator('.orangehrm-horizontal-padding').getByText('No Records Found');

  nameInput = this.inputByLabel('Name');
  saveBtn = this.page.getByRole('button', { name: 'Save' });
  cancelBtn = this.page.getByRole('button', { name: 'Cancel' });

  toastSuccess = this.page.locator('.oxd-toast--success');
  confirmDeleteBtn = this.page.getByRole('dialog').getByRole('button', { name: 'Yes, Delete' });
  cancelDeleteBtn = this.page.getByRole('dialog').getByRole('button', { name: 'No, Cancel' });

  constructor(page: Page) {
    super(page);
  }

  private async waitForTableLoaded(requireRows = false) {
    await WaitUtils.waitForHidden(this.loader);
    await WaitUtils.waitForVisible(this.categoriesTable);
    await expect(requireRows ? this.tableRows.first() : this.tableRows.first().or(this.noRecordsLabel)).toBeVisible();
  }

  private async submitAndVerifyToast() {
    await this.clickOnElement(this.saveBtn);
    await AssertUtils.visible(this.toastSuccess);
    await this.waitForTableLoaded(true);
  }

  async navigate() {
    await this.runWhen(!this.page.url().includes('/admin/jobCategory'), async () => {
      await this.runWhen(!this.page.url().includes('/admin/'), () => this.clickOnElement(this.adminLink));
      await WaitUtils.waitForHidden(this.loader);
      await this.clickOnElement(this.jobTopNav);
      await WaitUtils.waitForDropdownVisible(this.jobCategoriesMenuItem);
      await this.clickOnElement(this.jobCategoriesMenuItem);
    });
    await this.waitForTableLoaded();
  }

  async ensureOnListPage() {
    await WaitUtils.waitForHidden(this.loader);
    await this.runWhen(!this.page.url().includes('/admin/jobCategory') || !(await this.addBtn.isVisible()), () =>
      this.navigate()
    );
  }

  async openAddForm() {
    await this.ensureOnListPage();
    await this.clickOnElement(this.addBtn);
    await WaitUtils.waitForHidden(this.loader);
    await AssertUtils.visible(this.saveBtn);
  }

  async openEditForm(categoryName: string) {
    await this.ensureOnListPage();
    await this.clickOnElement(this.editRowBtn(categoryName));
    await WaitUtils.waitForHidden(this.loader);
    await AssertUtils.visible(this.saveBtn);
    await expect(this.nameInput).toHaveValue(categoryName);
  }

  async addJobCategory(customName?: string): Promise<string> {
    const categoryName = customName ?? `JobCat_${this.random}`;
    await this.openAddForm();
    await this.enterText(this.nameInput, categoryName);
    await this.submitAndVerifyToast();
    return categoryName;
  }

  async editJobCategory(existingName: string, updatedName?: string): Promise<string> {
    const newName = updatedName ?? `JobCat_Edit_${this.random}`;
    await this.openEditForm(existingName);
    await this.enterText(this.nameInput, newName);
    await this.submitAndVerifyToast();
    return newName;
  }

  async deleteJobCategory(categoryName: string, confirmDelete = true) {
    await this.ensureOnListPage();
    await this.clickOnElement(this.deleteRowBtn(categoryName));
    const deleteHandlers: Record<string, () => Promise<void>> = {
      true: async () => {
        await this.clickOnElement(this.confirmDeleteBtn);
        await AssertUtils.visible(this.toastSuccess);
        await WaitUtils.waitForHidden(this.loader);
      },
      false: () => this.clickOnElement(this.cancelDeleteBtn),
    };
    await deleteHandlers[String(confirmDelete)]();
  }

  async deleteMultipleJobCategories(categoryNames: string[], confirmDelete = true) {
    await this.ensureOnListPage();
    for (const name of categoryNames) {
      await this.clickOnElement(this.rowCheckbox(name));
    }
    await AssertUtils.visible(this.deleteSelectedBtn);
    await this.clickOnElement(this.deleteSelectedBtn);
    const deleteHandlers: Record<string, () => Promise<void>> = {
      true: async () => {
        await this.clickOnElement(this.confirmDeleteBtn);
        await AssertUtils.visible(this.toastSuccess);
        await WaitUtils.waitForHidden(this.loader);
      },
      false: () => this.clickOnElement(this.cancelDeleteBtn),
    };
    await deleteHandlers[String(confirmDelete)]();
  }

  async withTempCategory(runTest: (categoryName: string) => Promise<void>) {
    const categoryName = await this.addJobCategory();
    try {
      await runTest(categoryName);
    } finally {
      await this.runWhen(!this.page.isClosed(), () => this.deleteJobCategory(categoryName, true));
    }
  }

  async cleanupJobCategories(categoryNames: string[]) {
    for (const name of categoryNames) {
      const exists = (await this.categoryRow(name).count()) > 0;
      await this.runWhen(exists, () => this.deleteJobCategory(name, true));
    }
  }

  async verifyCategoryInList(categoryName: string) {
    await this.ensureOnListPage();
    await AssertUtils.visible(this.categoryRow(categoryName));
  }

  async verifyCategoryNotInList(categoryName: string) {
    await this.ensureOnListPage();
    await expect(this.categoryRow(categoryName)).toHaveCount(0);
  }

  async validateRequiredAndDuplicate(existingCategoryName: string) {
    const data = this.getUserData();
    await this.openAddForm();
    await this.clickOnElement(this.saveBtn);
    await AssertUtils.containsText(this.fieldError('Name'), data.validationMessages.required);
    await this.enterText(this.nameInput, existingCategoryName);
    await this.clickOnElement(this.saveBtn);
    await AssertUtils.containsText(this.fieldError('Name'), data.validationMessages.duplicateJobCategory);
    await this.clickOnElement(this.cancelBtn);
    await WaitUtils.waitForHidden(this.loader);
  }
}