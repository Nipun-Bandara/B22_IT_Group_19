import { BasePage } from './BasePage';

export type CategoryFormField = 'Category Name' | 'Parent Category';

const FIELD_TEST_IDS: Record<CategoryFormField, string> = {
  'Category Name': 'category-name',
  'Parent Category': 'category-parent',
};

export class CategoryFormPage extends BasePage {
  protected readonly path = '/admin/categories/add';

  openForEdit(categoryId: number): this {
    cy.visit(`/admin/categories/edit/${categoryId}`);
    return this;
  }

  enterName(name: string): this {
    this.nameField().clear().type(name);
    return this;
  }

  selectParent(label: string): this {
    this.parentField().select(label);
    return this;
  }

  save(): void {
    this.byTestId('category-save').click();
  }

  nameField() {
    return this.byTestId(FIELD_TEST_IDS['Category Name']);
  }

  selectedParent() {
    return this.parentField().find('option:selected');
  }

  parentOptions() {
    return this.parentField().find('option');
  }

  fieldError(field: CategoryFormField) {
    return this.byTestId(`${FIELD_TEST_IDS[field]}-error`);
  }

  form() {
    return this.byTestId('category-form');
  }

  notFoundMessage() {
    return this.byTestId('category-not-found');
  }

  private parentField() {
    return this.byTestId(FIELD_TEST_IDS['Parent Category']);
  }
}
