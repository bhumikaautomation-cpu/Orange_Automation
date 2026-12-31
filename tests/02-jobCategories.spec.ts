import { test } from "../fixtures/baseFixtures";

test.describe("OrangeHRM Admin - Job Categories Suite", () => {
  test("TC01 - Validate mandatory Name error on Add form", async ({
    jobCategoriesPage,
  }) => {
    const testData = jobCategoriesPage.getTestData();
    await jobCategoriesPage.clickAddButton();
    await jobCategoriesPage.verifyFieldError(
      "name",
      testData.inputs.blank,
      testData.messages.required,
    );
  });

  test("TC02 - Validate whitespace-only Name error on Add form", async ({
    jobCategoriesPage,
  }) => {
    const testData = jobCategoriesPage.getTestData();
    await jobCategoriesPage.clickAddButton();
    await jobCategoriesPage.verifyFieldError(
      "name",
      testData.inputs.whitespace,
      testData.messages.required,
    );
  });

  test("TC03 - Validate maximum length error on Add form", async ({
    jobCategoriesPage,
  }) => {
    const testData = jobCategoriesPage.getTestData();
    await jobCategoriesPage.clickAddButton();
    await jobCategoriesPage.verifyFieldError(
      "name",
      await jobCategoriesPage.createTextWithLength(
        testData.prefixes.jobCategory,
        testData.limits.categoryMax + 1,
      ),
      testData.messages.longCategoryName,
    );
  });

  test("TC04 - Validate duplicate Name error on Add form", async ({
    jobCategoriesPage,
    categoryRecords,
  }) => {
    const testData = jobCategoriesPage.getTestData();
    const createdCategoryNames = await categoryRecords(1);
    const createdCategoryName = createdCategoryNames[0];
    await jobCategoriesPage.clickAddButton();
    await jobCategoriesPage.verifyFieldError(
      "name",
      createdCategoryName,
      testData.messages.duplicateJobCategory,
    );
  });

  test("TC05 - Validate case-insensitive duplicate Name error on Add form", async ({
    jobCategoriesPage,
    categoryRecords,
  }) => {
    const testData = jobCategoriesPage.getTestData();
    const createdCategoryNames = await categoryRecords(1);
    const createdCategoryName = createdCategoryNames[0];
    await jobCategoriesPage.clickAddButton();
    await jobCategoriesPage.verifyFieldError(
      "name",
      createdCategoryName.toUpperCase(),
      testData.messages.duplicateJobCategory,
    );
  });

  test("TC06 - Add new Job Category and verify in list", async ({
    jobCategoriesPage,
    categoryRecords,
  }) => {
    const createdCategoryNames = await categoryRecords(1);
    const createdCategoryName = createdCategoryNames[0];
    await jobCategoriesPage.verifyCategoryExistsInTable(createdCategoryName);
  });

  test("TC07 - Edit newly created Job Category and verify in list", async ({
    jobCategoriesPage,
    categoryRecords,
  }) => {
    const createdCategoryNames = await categoryRecords(1);
    const createdCategoryName = createdCategoryNames[0];
    const editedCategoryName =
      await jobCategoriesPage.editCategory(createdCategoryName);
    await jobCategoriesPage.verifyCategoryExistsInTable(editedCategoryName);
  });

  test("TC08 - Cancel edit keeps original Job Category name", async ({
    jobCategoriesPage,
    categoryRecords,
  }) => {
    const createdCategoryNames = await categoryRecords(1);
    const createdCategoryName = createdCategoryNames[0];
    const unsavedCategoryName =
      await jobCategoriesPage.cancelEditCategory(createdCategoryName);
    await jobCategoriesPage.verifyCategoryExistsInTable(createdCategoryName);
    await jobCategoriesPage.verifyCategoryNotInTable(unsavedCategoryName);
  });

  test("TC09 - Validate mandatory Name error on Edit form", async ({
    jobCategoriesPage,
    categoryRecords,
  }) => {
    const testData = jobCategoriesPage.getTestData();
    const createdCategoryNames = await categoryRecords(1);
    const createdCategoryName = createdCategoryNames[0];
    await jobCategoriesPage.openEditCategoryForm(createdCategoryName);
    await jobCategoriesPage.verifyFieldError(
      "name",
      testData.inputs.blank,
      testData.messages.required,
    );
  });

  test("TC10 - Validate duplicate Name error on Edit form", async ({
    jobCategoriesPage,
    categoryRecords,
  }) => {
    const testData = jobCategoriesPage.getTestData();
    const createdCategoryNames = await categoryRecords(2);
    const firstCategoryName = createdCategoryNames[0];
    const secondCategoryName = createdCategoryNames[1];
    await jobCategoriesPage.openEditCategoryForm(secondCategoryName);
    await jobCategoriesPage.verifyFieldError(
      "name",
      firstCategoryName,
      testData.messages.duplicateJobCategory,
    );
  });

  test("TC11 - Delete newly created Job Category and verify removed", async ({
    jobCategoriesPage,
    categoryRecords,
  }) => {
    const createdCategoryNames = await categoryRecords(1);
    const createdCategoryName = createdCategoryNames[0];
    await jobCategoriesPage.deleteCategory(createdCategoryName);
    await jobCategoriesPage.verifyCategoryNotInTable(createdCategoryName);
  });

  test("TC12 - Cancel delete keeps newly created Job Category", async ({
    jobCategoriesPage,
    categoryRecords,
  }) => {
    const createdCategoryNames = await categoryRecords(1);
    const createdCategoryName = createdCategoryNames[0];
    await jobCategoriesPage.cancelDeleteCategory(createdCategoryName);
    await jobCategoriesPage.verifyCategoryExistsInTable(createdCategoryName);
  });

  test("TC13 - Delete multiple Job Categories and verify removed", async ({
    jobCategoriesPage,
    categoryRecords,
  }) => {
    const createdCategoryNames = await categoryRecords(2);
    const firstCategoryName = createdCategoryNames[0];
    const secondCategoryName = createdCategoryNames[1];
    await jobCategoriesPage.deleteMultipleCategories(createdCategoryNames);
    await jobCategoriesPage.verifyCategoryNotInTable(firstCategoryName);
    await jobCategoriesPage.verifyCategoryNotInTable(secondCategoryName);
  });

  test("TC14 - Validate Heading of Job Categories page", async ({
    jobCategoriesPage,
  }) => {
    const testData = jobCategoriesPage.getTestData();
    await jobCategoriesPage.verifyPageHeading(testData.headings.jobCategories);
  });

  test("TC15 - Validate Add Job Category page title and basic form UI/text", async ({
    jobCategoriesPage,
  }) => {
    await jobCategoriesPage.clickAddButton();
    await jobCategoriesPage.verifyFormUI("addJobCategory");
  });

  test("TC16 - Validate Edit Job Category page title, form UI/text, and Save button enabled by default", async ({
    jobCategoriesPage,
    categoryRecords,
  }) => {
    const createdCategoryNames = await categoryRecords(1);
    const createdCategoryName = createdCategoryNames[0];
    await jobCategoriesPage.openEditCategoryForm(createdCategoryName);
    await jobCategoriesPage.verifyFormUI("editJobCategory");
  });

  test("TC17 - Cancel while adding category and verify record count and table entry remain unchanged", async ({
    jobCategoriesPage,
  }) => {
    const tableSnapshot =
      await jobCategoriesPage.captureTableSnapshot("jobCategory");
    const unsavedCategoryName = await jobCategoriesPage.cancelAddCategory();

    await jobCategoriesPage.verifyTableUnchanged(
      "jobCategory",
      tableSnapshot.count,
      tableSnapshot.values,
    );
    await jobCategoriesPage.verifyCategoryNotInTable(unsavedCategoryName);
  });

  test("TC18 - Cancel while editing category and verify record count and table entry remain unchanged", async ({
    jobCategoriesPage,
    categoryRecords,
  }) => {
    const createdCategoryNames = await categoryRecords(1);
    const createdCategoryName = createdCategoryNames[0];
    const tableSnapshot =
      await jobCategoriesPage.captureTableSnapshot("jobCategory");
    const unsavedCategoryName =
      await jobCategoriesPage.cancelEditCategory(createdCategoryName);

    await jobCategoriesPage.verifyTableUnchanged(
      "jobCategory",
      tableSnapshot.count,
      tableSnapshot.values,
    );

    await jobCategoriesPage.verifyCategoryExistsInTable(createdCategoryName);
    await jobCategoriesPage.verifyCategoryNotInTable(unsavedCategoryName);
  });

  test("TC19 - Validate Delete confirmation modal UI", async ({
    jobCategoriesPage,
    categoryRecords,
  }) => {
    const createdCategoryNames = await categoryRecords(1);
    const createdCategoryName = createdCategoryNames[0];
    await jobCategoriesPage.openDeleteCategoryModal(createdCategoryName);
    await jobCategoriesPage.verifyDeleteModalUI();
  });

  test("TC20 - Validate Delete confirmation modal closes with X button", async ({
    jobCategoriesPage,
    categoryRecords,
  }) => {
    const createdCategoryNames = await categoryRecords(1);
    const createdCategoryName = createdCategoryNames[0];
    await jobCategoriesPage.openDeleteCategoryModal(createdCategoryName);
    await jobCategoriesPage.closeDeleteModalWithX();
    await jobCategoriesPage.verifyCategoryExistsInTable(createdCategoryName);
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
    categoryRecords,
  }) => {
    const testData = jobCategoriesPage.getTestData();
    const createdCategoryNames = await categoryRecords(1);
    const createdCategoryName = createdCategoryNames[0];
    await jobCategoriesPage.openEditCategoryForm(createdCategoryName);
    await jobCategoriesPage.verifyFieldError(
      "name",
      await jobCategoriesPage.createTextWithLength(
        testData.prefixes.jobCategory,
        testData.limits.categoryMax + 1,
      ),
      testData.messages.longCategoryName,
    );
  });

  test("TC24 - Validate whitespace-only Name error on Edit form", async ({
    jobCategoriesPage,
    categoryRecords,
  }) => {
    const testData = jobCategoriesPage.getTestData();
    const createdCategoryNames = await categoryRecords(1);
    const createdCategoryName = createdCategoryNames[0];
    await jobCategoriesPage.openEditCategoryForm(createdCategoryName);
    await jobCategoriesPage.verifyFieldError(
      "name",
      testData.inputs.whitespace,
      testData.messages.required,
    );
  });

  test("TC25 - Add Job Category with exactly 50 characters and verify in list", async ({
    jobCategoriesPage,
  }) => {
    const testData = jobCategoriesPage.getTestData();
    const exactLengthCategoryName =
      await jobCategoriesPage.createExactLengthCategory(
        testData.limits.categoryMax,
      );
    try {
      await jobCategoriesPage.createCategory(exactLengthCategoryName);
      await jobCategoriesPage.verifyCategoryExistsInTable(
        exactLengthCategoryName,
      );
    } finally {
      await jobCategoriesPage.deleteCategory(exactLengthCategoryName);
    }
  });

  test("TC26 - Cancel delete multiple keeps Job Categories in list", async ({
    jobCategoriesPage,
    categoryRecords,
  }) => {
    const createdCategoryNames = await categoryRecords(2);
    const firstCategoryName = createdCategoryNames[0];
    const secondCategoryName = createdCategoryNames[1];
    await jobCategoriesPage.cancelDeleteMultipleCategories(
      createdCategoryNames,
    );
    await jobCategoriesPage.verifyCategoryExistsInTable(firstCategoryName);
    await jobCategoriesPage.verifyCategoryExistsInTable(secondCategoryName);
  });

  test("TC27 - Validate Records Found count matches table rows", async ({
    jobCategoriesPage,
  }) => {
    await jobCategoriesPage.verifyRecordsFoundCount();
  });

  test("TC28 - Validate invalid URL and server error 500 handling", async ({
    jobCategoriesPage,
  }) => {
    const testData = jobCategoriesPage.getTestData();
    await jobCategoriesPage.verifyBrokenLink(testData.urls.brokenLink);
    await jobCategoriesPage.verifyBrokenLink(
      testData.pages.jobCategories.path,
      testData.statusCodes.serverError,
    );
  });

  test("TC29 - Validate bulk delete confirmation modal UI and close with X button", async ({
    jobCategoriesPage,
    categoryRecords,
  }) => {
    const createdCategoryNames = await categoryRecords(2);
    await jobCategoriesPage.selectMultipleRecords(createdCategoryNames);
    await jobCategoriesPage.clickDeleteSelected();
    await jobCategoriesPage.verifyDeleteModalUI();
    await jobCategoriesPage.closeDeleteModalWithX();
    for (const createdCategoryName of createdCategoryNames) {
      await jobCategoriesPage.verifyCategoryExistsInTable(createdCategoryName);
    }
  });

  test("TC30 - Edit Job Category and delete edited Job Category cleanly", async ({
    jobCategoriesPage,
    categoryRecords,
  }) => {
    const createdCategoryNames = await categoryRecords(1);
    for (const originalCategoryName of createdCategoryNames) {
      const editedCategoryName =
        await jobCategoriesPage.editCategory(originalCategoryName);
      await jobCategoriesPage.verifyCategoryExistsInTable(editedCategoryName);
      await jobCategoriesPage.deleteCategory(editedCategoryName);
      await jobCategoriesPage.verifyCategoryNotInTable(editedCategoryName);
    }
  });

  test("TC31 - Add Job Category with special characters and numbers and verify in list", async ({
    jobCategoriesPage,
  }) => {
    const testData = jobCategoriesPage.getTestData();
    const specialCategoryName = `${await jobCategoriesPage.generateRandomText("jobCategory")}${testData.inputs.usernameSeparator}${testData.userSuffixes.first}`;
    try {
      await jobCategoriesPage.createCategory(specialCategoryName);
      await jobCategoriesPage.verifyCategoryExistsInTable(specialCategoryName);
    } finally {
      await jobCategoriesPage.deleteRecordIfExists(specialCategoryName);
    }
  });
});