import { test } from '../fixtures/baseFixtures';

test.describe('OrangeHRM Admin - Job Categories Suite', () => {
  test('TC01 - Validate mandatory Name error on Add form', async ({ jobPage }) => {
    await jobPage.clickAddButton();
    await jobPage.verifyRequiredError();
  });

  test('TC02 - Validate whitespace-only Name error on Add form', async ({ jobPage }) => {
    await jobPage.clickAddButton();
    await jobPage.enterName('     ');
    await jobPage.verifyRequiredError();
  });

  test('TC03 - Validate max 50 characters error on Add form', async ({ jobPage }) => {
    await jobPage.clickAddButton();
    await jobPage.verifyMaxLengthError();
  });

  test('TC04 - Validate duplicate Name error on Add form', async ({ jobPage, newCategory }) => {
    await jobPage.clickAddButton();
    await jobPage.verifyDuplicateError(newCategory);
  });

  test('TC05 - Validate case-insensitive duplicate Name error on Add form', async ({ jobPage, newCategory }) => {
    await jobPage.clickAddButton();
    await jobPage.verifyDuplicateError(newCategory.toUpperCase());
  });

  test('TC06 - Add new Job Category and verify in list', async ({ jobPage, newCategory }) => {
    await jobPage.verifyExists(newCategory);
  });

  test('TC07 - Edit newly created Job Category and verify in list', async ({ jobPage }) => {
    let activeName: string | undefined;
    try {
      const oldName = await jobPage.createCategory();
      activeName = oldName;
      const updatedName = await jobPage.editCategory(oldName);
      activeName = updatedName;
      await jobPage.verifyExists(updatedName);
    } finally {
      if (activeName) {
        await jobPage.deleteCategory(activeName);
      }
    }
  });

  test('TC08 - Cancel edit keeps original Job Category name', async ({ jobPage, newCategory }) => {
    const unsavedName = await jobPage.cancelEdit(newCategory);
    await jobPage.verifyExists(newCategory);
    await jobPage.verifyNotExists(unsavedName);
  });

  test('TC09 - Validate mandatory Name error on Edit form', async ({ jobPage, newCategory }) => {
    await jobPage.openEdit(newCategory);
    await jobPage.enterName('');
    await jobPage.verifyRequiredError();
  });

  test('TC10 - Validate duplicate Name error on Edit form', async ({ jobPage, newCategory }) => {
    let existingName: string | undefined;
    try {
      existingName = await jobPage.createCategory();
      await jobPage.openEdit(newCategory);
      await jobPage.verifyDuplicateError(existingName);
    } finally {
      if (existingName) {
        await jobPage.deleteCategory(existingName);
      }
    }
  });

  test('TC11 - Delete newly created Job Category and verify removed', async ({ jobPage }) => {
    const name = await jobPage.createCategory();
    await jobPage.deleteCategory(name);
    await jobPage.verifyNotExists(name);
  });

  test('TC12 - Cancel delete keeps newly created Job Category', async ({ jobPage, newCategory }) => {
    await jobPage.cancelDelete(newCategory);
    await jobPage.verifyExists(newCategory);
  });

  test('TC13 - Delete multiple Job Categories and verify removed', async ({ jobPage, newCategories }) => {
    const [first, second] = newCategories;
    await jobPage.deleteMultiple([first, second]);
    await jobPage.verifyNotExists(first);
    await jobPage.verifyNotExists(second);
  });
    // --- 6 Net-New Test Cases from Screenshot ---

  test('TC14 - Validate Heading of Job Categories page', async ({ jobPage }) => {
    await jobPage.verifyPageHeading('Job Categories');
  });

  test('TC15 - Validate Add Job Category page title and basic form UI/text', async ({ jobPage }) => {
    await jobPage.clickAddButton();
    await jobPage.verifyAddFormUI();
    await jobPage.clickCancelButton();
  });

  test('TC16 - Validate Edit Job Category page title, form UI/text, and Save button enabled by default', async ({ jobPage, newCategory }) => {
    await jobPage.openEdit(newCategory);
    await jobPage.verifyEditFormUI();
    await jobPage.clickCancelButton();
  });

  test('TC17 - Cancel while adding category and verify record count and table entry remain unchanged', async ({ jobPage }) => {
    const initialCount = await jobPage.getTableRowCount();
    const initialCategories = await jobPage.getAllCellTextsInColumn(1);

    const unsavedName = await jobPage.cancelAddCategory();

    await jobPage.verifyTableUnchanged(initialCount, initialCategories);
    await jobPage.verifyNotExists(unsavedName);
  });

  test('TC18 - Cancel while editing category and verify record count and table entry remain unchanged', async ({ jobPage, newCategory }) => {
    const initialCount = await jobPage.getTableRowCount();
    const initialCategories = await jobPage.getAllCellTextsInColumn(1);

    const unsavedName = await jobPage.cancelEdit(newCategory);

    await jobPage.verifyTableUnchanged(initialCount, initialCategories);
    await jobPage.verifyExists(newCategory);
    await jobPage.verifyNotExists(unsavedName);
  });

  test('TC19 - Validate Delete confirmation modal UI', async ({ jobPage, newCategory }) => {
    await jobPage.openDeleteModal(newCategory);
    await jobPage.verifyDeleteModalUI();
    await jobPage.closeDeleteModalWithX();
  });
});