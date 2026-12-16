import { Page } from '@playwright/test';
import { CommonPage } from './CommonPage';
import { UploadFilePayload } from '../utils/Actions';
import { AssertUtils } from '../utils/AssertUtils';

export type SpecFileType = 'txt' | 'pdf' | 'csv' | 'png' | 'exe';

export class JobTitlesPage extends CommonPage {
  jobTitlesItem = this.page.getByRole('menuitem', { name: 'Job Titles', exact: true });
  jobTitleInput = this.inputByLabel('Job Title');
  jobDescriptionInput = this.textareaByLabel('Job Description');
  jobSpecificationInput = this.page.locator('input[type="file"]');
  noFileSelectedText = this.formFieldGroup('Job Specification').getByText('No File Selected');
  uploadedFileName = (fileName: string) => this.page.getByText(fileName);
  replaceCurrentRadio = this.page.locator('label').filter({ hasText: 'Replace Current' });
  noteInput = this.textareaByLabel('Note');

  constructor(page: Page) {
    super(page);
  }

  async openPage() {
    await this.openJobSubPage('/admin/viewJobTitleList', this.jobTitlesItem);
  }

  createDynamicTitle(prefix = 'BtestJobTitle-') {
    return `${prefix}${this.generateRandomText()}`;
  }

  createSpecFile(extension: SpecFileType = 'txt', sizeInBytes = 1024): UploadFilePayload {
    const mimeTypes: Record<SpecFileType, string> = {
      txt: 'text/plain',
      pdf: 'application/pdf',
      csv: 'text/csv',
      png: 'image/png',
      exe: 'application/octet-stream',
    };
    return {
      name: `spec_${this.generateRandomText()}.${extension}`,
      mimeType: mimeTypes[extension],
      buffer: Buffer.from('A'.repeat(sizeInBytes)),
    };
  }

  async enterJobTitle(title: string) {
    await this.enterText(this.jobTitleInput, title);
  }

  async enterJobDescription(description: string) {
    await this.enterText(this.jobDescriptionInput, description);
  }

  async uploadJobSpecification(file: UploadFilePayload) {
    await this.uploadFile(this.jobSpecificationInput, file);
  }

  async enterNote(note: string) {
    await this.enterText(this.noteInput, note);
  }

  async createJobTitle(
    title = this.createDynamicTitle(),
    description = `Description_${this.generateRandomText()}`,
    note = `Note_${this.generateRandomText()}`,
    file?: UploadFilePayload
  ) {
    await this.openPage();
    await this.clickAddButton();
    await this.enterJobTitle(title);
    await this.enterJobDescription(description);
    if (file) await this.uploadJobSpecification(file);
    await this.enterNote(note);
    await this.saveAndReturnToList();
    return title;
  }

  async openEdit(title: string) {
    await this.openPage();
    await this.clickElement(this.editIcon(title));
    await this.waitUtils.waitUntilHidden(this.loadingSpinner);
    await this.waitUtils.waitForInputValue(this.jobTitleInput, title);
  }

  async editJobTitle(oldTitle: string) {
    const newTitle = this.createDynamicTitle();
    const newDescription = `UpdatedDesc_${this.generateRandomText()}`;
    await this.openEdit(oldTitle);
    await this.enterJobTitle(newTitle);
    await this.enterJobDescription(newDescription);
    await this.enterNote(`UpdatedNote_${this.generateRandomText()}`);
    await this.saveAndReturnToList();
    return { newTitle, newDescription };
  }

  async replaceUploadedFileOnEdit(title: string, newFile: UploadFilePayload) {
    await this.openEdit(title);
    await this.clickElement(this.replaceCurrentRadio);
    await this.uploadJobSpecification(newFile);
    await this.saveAndReturnToList();
  }

  async cancelEdit(oldTitle: string) {
    const unsavedTitle = this.createDynamicTitle();
    await this.openEdit(oldTitle);
    await this.enterJobTitle(unsavedTitle);
    await this.clickCancelButton();
    return unsavedTitle;
  }

  async deleteJobTitle(title: string) {
    await this.openPage();
    await this.deleteRecord(title);
  }

  async cancelDelete(title: string) {
    await this.openPage();
    await this.cancelDeleteRecord(title);
  }

  async deleteMultiple(titles: string[]) {
    await this.openPage();
    await this.deleteMultipleRecords(titles);
  }

  async verifyExists(title: string, expectedDescription?: string) {
    await this.openPage();
    await this.verifyRecordExists(title, expectedDescription);
  }

  async verifyNotExists(title: string) {
    await this.openPage();
    await this.verifyRecordNotExists(title);
  }

  async verifyUploadedFileInEdit(title: string, expectedFileName: string) {
    await this.openEdit(title);
    await AssertUtils.verifyVisible(this.uploadedFileName(expectedFileName));
    await this.clickCancelButton();
  }

  async verifyBlankFileIgnored() {
    const blankFile = this.createSpecFile('txt', 0);
    let createdTitle: string | undefined;
    try {
      createdTitle = await this.createJobTitle(
        this.createDynamicTitle(),
        `Desc_${this.generateRandomText()}`,
        `Note_${this.generateRandomText()}`,
        blankFile
      );
      await this.openEdit(createdTitle);
      await this.waitUtils.waitUntilHidden(this.uploadedFileName(blankFile.name));
      await this.clickCancelButton();
    } finally {
      if (createdTitle) await this.deleteJobTitle(createdTitle);
    }
  }

  async verifyFileUploadByType(extension: SpecFileType) {
    const specFile = this.createSpecFile(extension);
    let createdTitle: string | undefined;
    try {
      createdTitle = await this.createJobTitle(
        this.createDynamicTitle(),
        `Desc_${this.generateRandomText()}`,
        `Note_${this.generateRandomText()}`,
        specFile
      );
      await this.verifyExists(createdTitle);
      await this.verifyUploadedFileInEdit(createdTitle, specFile.name);
    } finally {
      if (createdTitle) await this.deleteJobTitle(createdTitle);
    }
  }

  async verifyRequiredError() {
    await this.verifyRequiredFieldError('Job Title');
  }

  async verifyDuplicateError(existingTitle: string) {
    const { messages } = this.getTestData();
    await this.verifyDuplicateFieldError('Job Title', existingTitle, messages.duplicateJobTitle);
  }

  async verifyJobTitleSorting(firstTitle: string, secondTitle: string) {
    await this.verifyColumnSorting('Job Titles', firstTitle, secondTitle);
  }
}