import { test } from '../fixtures/baseFixtures';

test.describe('OrangeHRM Admin - Job Categories Suite', () => {
  test('JC01 - Validate mandatory Name error on Add form', async ({ jobPage }) => {
    await jobPage.clickAdd();
    await jobPage.verifyRequiredError();
  });

  test('JC02 - Validate whitespace-only Name error on Add form', async ({ jobPage }) => {
    await jobPage.clickAdd();
    await jobPage.enterName('     ');
    await jobPage.verifyRequiredError();
  });

  test('JC03 - Validate max 50 characters error on Add form', async ({ jobPage }) => {
    await jobPage.clickAdd();
    await jobPage.verifyMaxLengthError();
  });

  test('JC04 - Validate duplicate Name error on Add form', async ({ jobPage, newCategory }) => {
    await jobPage.clickAdd();
    await jobPage.verifyDuplicateError(newCategory);
  });

  test('JC05 - Validate case-insensitive duplicate Name error on Add form', async ({ jobPage, newCategory }) => {
    await jobPage.clickAdd();
    await jobPage.verifyDuplicateError(newCategory.toUpperCase());
  });

  test('JC06 - Add new Job Category and verify in list', async ({ jobPage, newCategory }) => {
    await jobPage.verifyExists(newCategory);
  });

  test('JC07 - Edit newly created Job Category and verify in list', async ({ jobPage }) => {
    const oldName = await jobPage.createCategory();
    let activeName = oldName;
    try {
      const updatedName = await jobPage.editCategory(oldName);
      activeName = updatedName;
      await jobPage.verifyExists(updatedName);
    } finally {
      await jobPage.deleteCategory(activeName);
    }
  });

  test('JC08 - Cancel edit keeps original Job Category name', async ({ jobPage, newCategory }) => {
    const unsavedName = await jobPage.cancelEdit(newCategory);
    await jobPage.verifyExists(newCategory);
    await jobPage.verifyNotExists(unsavedName);
  });

  test('JC09 - Validate mandatory Name error on Edit form', async ({ jobPage, newCategory }) => {
    await jobPage.openEdit(newCategory);
    await jobPage.enterName('');
    await jobPage.verifyRequiredError();
  });

  test('JC10 - Validate duplicate Name error on Edit form', async ({ jobPage, newCategory }) => {
    const existingName = await jobPage.createCategory();
    try {
      await jobPage.openEdit(newCategory);
      await jobPage.verifyDuplicateError(existingName);
    } finally {
      await jobPage.deleteCategory(existingName);
    }
  });

  test('JC11 - Delete newly created Job Category and verify removed', async ({ jobPage }) => {
    const name = await jobPage.createCategory();
    await jobPage.deleteCategory(name);
    await jobPage.verifyNotExists(name);
  });

  test('JC12 - Cancel delete keeps newly created Job Category', async ({ jobPage, newCategory }) => {
    await jobPage.cancelDelete(newCategory);
    await jobPage.verifyExists(newCategory);
  });

  test('JC13 - Delete multiple Job Categories and verify removed', async ({ jobPage }) => {
    const first = await jobPage.createCategory();
    const second = await jobPage.createCategory();

    await jobPage.deleteMultiple([first, second]);
    await jobPage.verifyNotExists(first);
    await jobPage.verifyNotExists(second);
  });
});