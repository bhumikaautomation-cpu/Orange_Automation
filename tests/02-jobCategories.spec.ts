import { test } from "../fixtures/baseFixtures";

test.describe("OrangeHRM Admin - Job Categories Suite", () => {
  test("TC01 - Validate mandatory Name error on Add form", async ({
    jobCategoriesPage,
  }) => {
    const { inputs, messages } = jobCategoriesPage.getTestData();
    await jobCategoriesPage.clickAddButton();
    await jobCategoriesPage.verifyFieldError(
      "name",
      inputs.blank,
      messages.required,
    );
  });

  test("TC02 - Validate whitespace-only Name error on Add form", async ({
    jobCategoriesPage,
  }) => {
    const { inputs, messages } = jobCategoriesPage.getTestData();
    await jobCategoriesPage.clickAddButton();
    await jobCategoriesPage.verifyFieldError(
      "name",
      inputs.whitespace,
      messages.required,
    );
  });

  test("TC03 - Validate maximum length error on Add form", async ({
    jobCategoriesPage,
  }) => {
    const { messages, prefixes, limits } = jobCategoriesPage.getTestData();
    await jobCategoriesPage.clickAddButton();
    await jobCategoriesPage.verifyFieldError(
      "name",
      jobCategoriesPage.createTextWithLength(
        prefixes.jobCategory,
        limits.categoryMax + 1,
      ),
      messages.longCategoryName,
    );
  });

  test("TC04 - Validate duplicate Name error on Add form", async ({
    jobCategoriesPage,
    newCategory,
  }) => {
    const { messages } = jobCategoriesPage.getTestData();
    await jobCategoriesPage.clickAddButton();
    await jobCategoriesPage.verifyFieldError(
      "name",
      newCategory,
      messages.duplicateJobCategory,
    );
  });

  test("TC05 - Validate case-insensitive duplicate Name error on Add form", async ({
    jobCategoriesPage,
    newCategory,
  }) => {
    const { messages } = jobCategoriesPage.getTestData();
    await jobCategoriesPage.clickAddButton();
    await jobCategoriesPage.verifyFieldError(
      "name",
      newCategory.toUpperCase(),
      messages.duplicateJobCategory,
    );
  });

  test("TC06 - Add new Job Category and verify in list", async ({
    jobCategoriesPage,
    newCategory,
  }) => {
    await jobCategoriesPage.verifyCategoryExistsInTable(newCategory);
  });

  test("TC07 - Edit newly created Job Category and verify in list", async ({
    jobCategoriesPage,
    newCategory,
  }) => {
    const editedName = await jobCategoriesPage.editCategory(newCategory);
    await jobCategoriesPage.verifyCategoryExistsInTable(editedName);
  });

  test("TC08 - Cancel edit keeps original Job Category name", async ({
    jobCategoriesPage,
    newCategory,
  }) => {
    const unsavedName = await jobCategoriesPage.cancelEditCategory(newCategory);
    await jobCategoriesPage.verifyCategoryExistsInTable(newCategory);
    await jobCategoriesPage.verifyCategoryNotInTable(unsavedName);
  });

  test("TC09 - Validate mandatory Name error on Edit form", async ({
    jobCategoriesPage,
    newCategory,
  }) => {
    const { inputs, messages } = jobCategoriesPage.getTestData();
    await jobCategoriesPage.openEditCategoryForm(newCategory);
    await jobCategoriesPage.verifyFieldError(
      "name",
      inputs.blank,
      messages.required,
    );
  });

  test("TC10 - Validate duplicate Name error on Edit form", async ({
    jobCategoriesPage,
    newCategories,
  }) => {
    const { messages } = jobCategoriesPage.getTestData();
    const [firstCategory, secondCategory] = newCategories;
    await jobCategoriesPage.openEditCategoryForm(secondCategory);
    await jobCategoriesPage.verifyFieldError(
      "name",
      firstCategory,
      messages.duplicateJobCategory,
    );
  });

  test("TC11 - Delete newly created Job Category and verify removed", async ({
    jobCategoriesPage,
    newCategory,
  }) => {
    await jobCategoriesPage.deleteCategory(newCategory);
    await jobCategoriesPage.verifyCategoryNotInTable(newCategory);
  });

  test("TC12 - Cancel delete keeps newly created Job Category", async ({
    jobCategoriesPage,
    newCategory,
  }) => {
    await jobCategoriesPage.cancelDeleteCategory(newCategory);
    await jobCategoriesPage.verifyCategoryExistsInTable(newCategory);
  });

  test("TC13 - Delete multiple Job Categories and verify removed", async ({
    jobCategoriesPage,
    newCategories,
  }) => {
    const [firstCategory, secondCategory] = newCategories;
    await jobCategoriesPage.deleteMultipleCategories(newCategories);
    await jobCategoriesPage.verifyCategoryNotInTable(firstCategory);
    await jobCategoriesPage.verifyCategoryNotInTable(secondCategory);
  });

  test("TC14 - Validate Heading of Job Categories page", async ({
    jobCategoriesPage,
  }) => {
    const { headings } = jobCategoriesPage.getTestData();
    await jobCategoriesPage.verifyPageHeading(headings.jobCategories);
  });

  test("TC15 - Validate Add Job Category page title and basic form UI/text", async ({
    jobCategoriesPage,
  }) => {
    await jobCategoriesPage.clickAddButton();
    await jobCategoriesPage.verifyFormUI("addJobCategory");
  });

  test("TC16 - Validate Edit Job Category page title, form UI/text, and Save button enabled by default", async ({
    jobCategoriesPage,
    newCategory,
  }) => {
    await jobCategoriesPage.openEditCategoryForm(newCategory);
    await jobCategoriesPage.verifyFormUI("editJobCategory");
  });

  test("TC17 - Cancel while adding category and verify record count and table entry remain unchanged", async ({
    jobCategoriesPage,
  }) => {
    const snapshot =
      await jobCategoriesPage.captureTableSnapshot("jobCategory");
    const unsavedName = await jobCategoriesPage.cancelAddCategory();

    await jobCategoriesPage.verifyTableUnchanged(
      "jobCategory",
      "jobCategory",
      snapshot.values,
    );
    await jobCategoriesPage.verifyCategoryNotInTable(unsavedName);
  });

  test("TC18 - Cancel while editing category and verify record count and table entry remain unchanged", async ({
    jobCategoriesPage,
    newCategory,
  }) => {
    const snapshot =
      await jobCategoriesPage.captureTableSnapshot("jobCategory");
    const unsavedName = await jobCategoriesPage.cancelEditCategory(newCategory);

    await jobCategoriesPage.verifyTableUnchanged(
      "jobCategory",
      "jobCategory",
      snapshot.values,
    );
    await jobCategoriesPage.verifyCategoryExistsInTable(newCategory);
    await jobCategoriesPage.verifyCategoryNotInTable(unsavedName);
  });

  test("TC19 - Validate Delete confirmation modal UI", async ({
    jobCategoriesPage,
    newCategory,
  }) => {
    await jobCategoriesPage.openDeleteCategoryModal(newCategory);
    await jobCategoriesPage.verifyDeleteModalUI();
  });

  test("TC20 - Validate Delete confirmation modal closes with X button", async ({
    jobCategoriesPage,
    newCategory,
  }) => {
    await jobCategoriesPage.openDeleteCategoryModal(newCategory);
    await jobCategoriesPage.closeDeleteModalWithX();
    await jobCategoriesPage.verifyCategoryExistsInTable(newCategory);
  });

  test("TC21 - Validate Job Categories page opens through Job menu click", async ({
    jobCategoriesPage,
  }) => {
    await jobCategoriesPage.dashboard.openDashboardPage();
    await jobCategoriesPage.openPageViaMenu("jobCategories");
  });

  test("TC22 - Validate Job Categories page opens through direct URL without broken links", async ({
    jobCategoriesPage,
  }) => {
    await jobCategoriesPage.dashboard.openDashboardPage();
    await jobCategoriesPage.openPageByUrl("jobCategories");
  });

  test("TC23 - Validate maximum length error on Edit form", async ({
    jobCategoriesPage,
    newCategory,
  }) => {
    const { messages, prefixes, limits } = jobCategoriesPage.getTestData();
    await jobCategoriesPage.openEditCategoryForm(newCategory);
    await jobCategoriesPage.verifyFieldError(
      "name",
      jobCategoriesPage.createTextWithLength(
        prefixes.jobCategory,
        limits.categoryMax + 1,
      ),
      messages.longCategoryName,
    );
  });

  test("TC24 - Validate whitespace-only Name error on Edit form", async ({
    jobCategoriesPage,
    newCategory,
  }) => {
    const { inputs, messages } = jobCategoriesPage.getTestData();
    await jobCategoriesPage.openEditCategoryForm(newCategory);
    await jobCategoriesPage.verifyFieldError(
      "name",
      inputs.whitespace,
      messages.required,
    );
  });

  test("TC25 - Add Job Category with exactly 50 characters and verify in list", async ({
    jobCategoriesPage,
  }) => {
    const { limits } = jobCategoriesPage.getTestData();
    const exactName = jobCategoriesPage.createExactLengthCategory(
      limits.categoryMax,
    );
    try {
      await jobCategoriesPage.createCategory(exactName);
      await jobCategoriesPage.verifyCategoryExistsInTable(exactName);
    } finally {
      await jobCategoriesPage.deleteCategory(exactName);
    }
  });

  test("TC26 - Cancel delete multiple keeps Job Categories in list", async ({
    jobCategoriesPage,
    newCategories,
  }) => {
    const [firstCategory, secondCategory] = newCategories;
    await jobCategoriesPage.cancelDeleteMultipleCategories(newCategories);
    await jobCategoriesPage.verifyCategoryExistsInTable(firstCategory);
    await jobCategoriesPage.verifyCategoryExistsInTable(secondCategory);
  });

  test("TC27 - Validate Records Found count matches table rows", async ({
    jobCategoriesPage,
  }) => {
    await jobCategoriesPage.verifyRecordsFoundCount();
  });
});
