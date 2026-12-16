import { test } from '../fixtures/baseFixtures';

test.describe('OrangeHRM Admin - Job Titles Suite', () => {
  test('TC01 - Verify Job Titles page header', async ({ jobTitlesPage }) => {
    await jobTitlesPage.verifyPageHeader('Job Titles');
  });

  test('TC02 - Verify Records Found count matches table rows', async ({ jobTitlesPage }) => {
    await jobTitlesPage.verifyRecordsFoundCount();
  });

  test('TC03 - Validate required Job Title error on Add', async ({ jobTitlesPage }) => {
    await jobTitlesPage.clickAddButton();
    await jobTitlesPage.verifyRequiredError();
  });

  test('TC04 - Validate whitespace Job Title error on Add', async ({ jobTitlesPage }) => {
    await jobTitlesPage.clickAddButton();
    await jobTitlesPage.enterJobTitle('     ');
    await jobTitlesPage.verifyRequiredError();
  });

  test('TC05 - Validate max 100 chars Job Title error', async ({ jobTitlesPage }) => {
    const { messages } = jobTitlesPage.getTestData();
    await jobTitlesPage.clickAddButton();
    await jobTitlesPage.enterJobTitle(`QAJobTitle@${'a'.repeat(92)}`);
    await jobTitlesPage.verifyFieldErrorAndCancel('Job Title', messages.max100Chars);
  });

  test('TC06 - Validate duplicate Job Title error on Add', async ({ jobTitlesPage, newJobTitle }) => {
    await jobTitlesPage.clickAddButton();
    await jobTitlesPage.verifyDuplicateError(newJobTitle);
  });

  test('TC07 - Validate case-insensitive duplicate Job Title error', async ({ jobTitlesPage, newJobTitle }) => {
    await jobTitlesPage.clickAddButton();
    await jobTitlesPage.verifyDuplicateError(newJobTitle.toUpperCase());
  });

  test('TC08 - Validate max 400 chars Job Description error', async ({ jobTitlesPage }) => {
    const { messages } = jobTitlesPage.getTestData();
    await jobTitlesPage.clickAddButton();
    await jobTitlesPage.enterJobTitle(jobTitlesPage.createDynamicTitle());
    await jobTitlesPage.enterJobDescription('a'.repeat(405));
    await jobTitlesPage.verifyFieldErrorAndCancel('Job Description', messages.max400Chars);
  });

  test('TC09 - Validate max 400 chars Note error', async ({ jobTitlesPage }) => {
    const { messages } = jobTitlesPage.getTestData();
    await jobTitlesPage.clickAddButton();
    await jobTitlesPage.enterJobTitle(jobTitlesPage.createDynamicTitle());
    await jobTitlesPage.enterNote('a'.repeat(405));
    await jobTitlesPage.verifyFieldErrorAndCancel('Note', messages.max400Chars);
  });

  test('TC10 - Validate oversized (>1MB) file upload error', async ({ jobTitlesPage }) => {
    const { messages } = jobTitlesPage.getTestData();
    await jobTitlesPage.clickAddButton();
    await jobTitlesPage.enterJobTitle(jobTitlesPage.createDynamicTitle());
    await jobTitlesPage.uploadJobSpecification(jobTitlesPage.createSpecFile('txt', 1024 * 1024 + 512));
    await jobTitlesPage.verifyFieldValidationError('Job Specification', messages.attachmentSizeExceeded);
    await jobTitlesPage.clickCancelButton();
  });

  test('TC11 - Verify blank (0-byte) file is not uploaded', async ({ jobTitlesPage }) => {
    await jobTitlesPage.verifyBlankFileIgnored();
  });

  test('TC12 - Validate unsupported file type (.exe) error', async ({ jobTitlesPage }) => {
    const { messages } = jobTitlesPage.getTestData();
    await jobTitlesPage.clickAddButton();
    await jobTitlesPage.enterJobTitle(jobTitlesPage.createDynamicTitle());
    await jobTitlesPage.uploadJobSpecification(jobTitlesPage.createSpecFile('exe', 512));
    await jobTitlesPage.verifyFieldValidationError('Job Specification', messages.fileTypeNotAllowed);
    await jobTitlesPage.clickCancelButton();
  });

  test('TC13 - Add Job Title without attachment', async ({ jobTitlesPage }) => {
    let createdTitle: string | undefined;
    try {
      const title = jobTitlesPage.createDynamicTitle();
      const description = `Desc_${jobTitlesPage.generateRandomText()}`;
      createdTitle = await jobTitlesPage.createJobTitle(title, description);
      await jobTitlesPage.verifyExists(createdTitle, description);
    } finally {
      if (createdTitle) await jobTitlesPage.deleteJobTitle(createdTitle);
    }
  });

  test('TC14 - Add Job Title with .txt file upload', async ({ jobTitlesPage }) => {
    await jobTitlesPage.verifyFileUploadByType('txt');
  });

  test('TC15 - Add Job Title with .pdf file upload', async ({ jobTitlesPage }) => {
    await jobTitlesPage.verifyFileUploadByType('pdf');
  });

  test('TC16 - Add Job Title with .csv file upload', async ({ jobTitlesPage }) => {
    await jobTitlesPage.verifyFileUploadByType('csv');
  });

  test('TC17 - Add Job Title with .png file upload', async ({ jobTitlesPage }) => {
    await jobTitlesPage.verifyFileUploadByType('png');
  });
  test('TC18 - Replace uploaded file on Edit Job Title', async ({ jobTitlesPage }) => {
    const replacementFile = jobTitlesPage.createSpecFile('pdf');
    let createdTitle: string | undefined;
    try {
      createdTitle = await jobTitlesPage.createJobTitle(
        jobTitlesPage.createDynamicTitle(),
        `Desc_${jobTitlesPage.generateRandomText()}`,
        `Note_${jobTitlesPage.generateRandomText()}`,
        jobTitlesPage.createSpecFile('txt')
      );
      await jobTitlesPage.replaceUploadedFileOnEdit(createdTitle, replacementFile);
      await jobTitlesPage.verifyUploadedFileInEdit(createdTitle, replacementFile.name);
    } finally {
      if (createdTitle) await jobTitlesPage.deleteJobTitle(createdTitle);
    }
  });

  test('TC19 - Edit Job Title and verify updated details', async ({ jobTitlesPage }) => {
    let activeTitle: string | undefined;
    try {
      activeTitle = await jobTitlesPage.createJobTitle();
      const { newTitle, newDescription } = await jobTitlesPage.editJobTitle(activeTitle);
      activeTitle = newTitle;
      await jobTitlesPage.verifyExists(newTitle, newDescription);
    } finally {
      if (activeTitle) await jobTitlesPage.deleteJobTitle(activeTitle);
    }
  });

  test('TC20 - Cancel edit keeps original Job Title', async ({ jobTitlesPage, newJobTitle }) => {
    const unsavedTitle = await jobTitlesPage.cancelEdit(newJobTitle);
    await jobTitlesPage.verifyExists(newJobTitle);
    await jobTitlesPage.verifyNotExists(unsavedTitle);
  });

  test('TC21 - Validate required Job Title error on Edit', async ({ jobTitlesPage, newJobTitle }) => {
    await jobTitlesPage.openEdit(newJobTitle);
    await jobTitlesPage.enterJobTitle('');
    await jobTitlesPage.verifyRequiredError();
  });

  test('TC22 - Validate duplicate Job Title error on Edit', async ({ jobTitlesPage, newJobTitle }) => {
    let existingTitle: string | undefined;
    try {
      existingTitle = await jobTitlesPage.createJobTitle();
      await jobTitlesPage.openEdit(newJobTitle);
      await jobTitlesPage.verifyDuplicateError(existingTitle);
    } finally {
      if (existingTitle) await jobTitlesPage.deleteJobTitle(existingTitle);
    }
  });

  test('TC23 - Delete single Job Title', async ({ jobTitlesPage }) => {
    const title = await jobTitlesPage.createJobTitle();
    await jobTitlesPage.deleteJobTitle(title);
    await jobTitlesPage.verifyNotExists(title);
  });

  test('TC24 - Cancel delete keeps Job Title', async ({ jobTitlesPage, newJobTitle }) => {
    await jobTitlesPage.cancelDelete(newJobTitle);
    await jobTitlesPage.verifyExists(newJobTitle);
  });

  test('TC25 - Delete multiple Job Titles', async ({ jobTitlesPage, newJobTitles }) => {
    const [first, second] = newJobTitles;
    await jobTitlesPage.deleteMultiple([first, second]);
    await jobTitlesPage.verifyNotExists(first);
    await jobTitlesPage.verifyNotExists(second);
  });

  test('TC26 - Sort Job Titles in Ascending & Descending order', async ({ jobTitlesPage }) => {
    let firstTitle: string | undefined;
    let secondTitle: string | undefined;
    try {
      firstTitle = await jobTitlesPage.createJobTitle(jobTitlesPage.createDynamicTitle('QAJobTitle@123_'));
      secondTitle = await jobTitlesPage.createJobTitle(jobTitlesPage.createDynamicTitle('QAJobTitle@aaa_'));
      await jobTitlesPage.verifyJobTitleSorting(firstTitle, secondTitle);
    } finally {
      if (firstTitle) await jobTitlesPage.deleteJobTitle(firstTitle);
      if (secondTitle) await jobTitlesPage.deleteJobTitle(secondTitle);
    }
  });

  test('TC27 - Verify Records Found count updates on Add and Delete', async ({ jobTitlesPage }) => {
    await jobTitlesPage.verifyRecordsFoundCount();
    let createdTitle: string | undefined;
    try {
      createdTitle = await jobTitlesPage.createJobTitle();
      await jobTitlesPage.verifyExists(createdTitle);
      await jobTitlesPage.verifyRecordsFoundCount();
    } finally {
      if (createdTitle) await jobTitlesPage.deleteJobTitle(createdTitle);
    }
    await jobTitlesPage.verifyNotExists(createdTitle!);
    await jobTitlesPage.verifyRecordsFoundCount();
  });
});