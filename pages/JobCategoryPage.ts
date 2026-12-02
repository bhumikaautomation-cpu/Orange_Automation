import { Page, expect } from '@playwright/test';
import { PlaywrightActions } from '../utils/Actions';
import { AssertUtils } from '../utils/AssertUtils';
import { WaitUtils } from '../utils/waitUtils';

export class JobCategoryPage extends PlaywrightActions {
    // --- Navigation & Loaders ---
    loader = this.page.locator('.oxd-loading-spinner');
    adminLink = this.page.getByRole('navigation').getByRole('link', { name: 'Admin', exact: true });
    jobTopNav = this.page.locator('.oxd-topbar-body-nav-tab').filter({ hasText: 'Job' });
    jobCategoriesMenuItem = this.page.getByRole('menuitem', { name: 'Job Categories', exact: true });

    // --- Dynamic Field & Row Locators ---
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
    rowCheckbox = (categoryName: string) =>
        this.categoryRow(categoryName).locator('.oxd-checkbox-input');
    editRowBtn = (categoryName: string) =>
        this.categoryRow(categoryName).locator('.bi-pencil-fill');
    deleteRowBtn = (categoryName: string) =>
        this.categoryRow(categoryName).locator('.bi-trash');

    // --- List Actions & Table ---
    addBtn = this.page.getByRole('button', { name: 'Add' });
    deleteSelectedBtn = this.page.getByRole('button', { name: 'Delete Selected' });
    categoriesTable = this.page.locator('.oxd-table');
    tableBody = this.categoriesTable.locator('.oxd-table-body');
    tableRows = this.tableBody.getByRole('row');
    noRecordsLabel = this.page.locator('.orangehrm-horizontal-padding').getByText('No Records Found');

    // --- Add / Edit Form ---
    nameInput = this.inputByLabel('Name');
    saveBtn = this.page.getByRole('button', { name: 'Save' });
    cancelBtn = this.page.getByRole('button', { name: 'Cancel' });

    // --- Toasts & Confirmation Dialog ---
    toastSuccess = this.page.locator('.oxd-toast--success');
    confirmDeleteBtn = this.page.getByRole('dialog').getByRole('button', { name: 'Yes, Delete' });
    cancelDeleteBtn = this.page.getByRole('dialog').getByRole('button', { name: 'No, Cancel' });

    constructor(page: Page) {
        super(page);
    }

    private async runWhen(condition: boolean, action: () => Promise<void>) {
        const handlers: Record<string, () => Promise<void>> = {
            true: action,
            false: async () => { },
        };
        await handlers[String(condition)]();
    }

    // =========================================================================
    // NAVIGATION HELPERS
    // =========================================================================

    async navigate() {
        await this.runWhen(!this.page.url().includes('/admin/jobCategory'), async () => {
            await this.openWebsite('/web/index.php/admin/jobCategory');
        });
        await WaitUtils.waitForHidden(this.loader);
        await WaitUtils.waitForVisible(this.categoriesTable);
        await expect(this.tableRows.first().or(this.noRecordsLabel)).toBeVisible();
    }

    async ensureOnListPage() {
        await WaitUtils.waitForHidden(this.loader);
        await this.runWhen(!this.page.url().includes('/admin/jobCategory') || !(await this.addBtn.isVisible()), () =>
            this.navigate()
        );
    }

    // =========================================================================
    // CRUD OPERATIONS (Add, Edit, Delete Single, Delete Multiple)
    // =========================================================================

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
        const categoryName = customName ?? this.randomStringGenerator('JobCat');
        await this.openAddForm();
        await this.enterText(this.nameInput, categoryName);
        await this.clickOnElement(this.saveBtn);
        await AssertUtils.visible(this.toastSuccess);
        await WaitUtils.waitForHidden(this.loader);
        await WaitUtils.waitForVisible(this.categoriesTable);
        await expect(this.tableRows.first()).toBeVisible();
        return categoryName;
    }

    async editJobCategory(existingName: string, updatedName?: string): Promise<string> {
        const newName = updatedName ?? this.randomStringGenerator('JobCat_Edit');
        await this.openEditForm(existingName);
        await this.enterText(this.nameInput, newName);
        await this.clickOnElement(this.saveBtn);
        await AssertUtils.visible(this.toastSuccess);
        await WaitUtils.waitForHidden(this.loader);
        await WaitUtils.waitForVisible(this.categoriesTable);
        await expect(this.tableRows.first()).toBeVisible();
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
    async cleanupJobCategories(categoryNames: string[]) {
        for (const name of categoryNames) {
            const exists = (await this.categoryRow(name).count()) > 0;
            exists && (await this.deleteJobCategory(name, true));
        }
    }

    // =========================================================================
    // VERIFICATION & NEGATIVE VALIDATION HELPERS
    // =========================================================================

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
        // 1. Empty submit -> "Required"
        await this.clickOnElement(this.saveBtn);
        await AssertUtils.containsText(this.fieldError('Name'), data.validationMessages.required);
        // 2. Duplicate name -> "Already exists"
        await this.enterText(this.nameInput, existingCategoryName);
        await this.clickOnElement(this.saveBtn);
        await AssertUtils.containsText(this.fieldError('Name'), data.validationMessages.duplicateJobCategory);
        await this.clickOnElement(this.cancelBtn);
        await WaitUtils.waitForHidden(this.loader);
    }
}