import { BasePage } from './BasePage';

export type CategoryColumn = 'ID' | 'Name' | 'Parent';

const SORT_FIELDS: Record<CategoryColumn, string> = { ID: 'id', Name: 'name', Parent: 'parent' };

// Rows are found by ID, because a main category's name also appears in the Parent column of its sub-categories.
export class CategoriesPage extends BasePage {
  protected readonly path = '/admin/categories';

  // The first list request must finish before a search or filter, or its late answer can replace the filtered rows.
  open(): this {
    super.open();
    return this.waitUntilLoaded();
  }

  waitUntilLoaded(): this {
    this.table().should('not.contain.text', 'Loading');
    return this;
  }

  // Waits until the rows of the previous list are gone, so that the next action works on the search result.
  searchFor(text: string): this {
    this.waitUntilLoaded();
    this.byTestId('category-search').clear().type(text);
    this.byTestId('category-search-button').click();
    this.table().find(`.category-name:not(:contains("${text}"))`).should('not.exist');
    return this;
  }

  filterByParent(name: string): this {
    this.waitUntilLoaded();
    this.byTestId('category-parent-filter').select(name);
    return this;
  }

  sortBy(column: CategoryColumn): this {
    this.table().find(`th[data-sort="${SORT_FIELDS[column]}"] button`).click();
    return this;
  }

  goToPage(page: number): this {
    this.byTestId('pagination').find(`button[aria-label="Page ${page}"]`).click();
    return this;
  }

  goToAddCategory(): void {
    this.byTestId('add-category').click();
  }

  editCategory(id: number): void {
    this.editButton(id).click();
  }

  // The dialog ignores Delete and Cancel clicks until its opening animation ends, which is when it takes the focus.
  deleteCategory(id: number): void {
    this.deleteButton(id).click();
    this.byTestId('confirm-dialog').should('have.focus');
  }

  rows() {
    return this.table().find('tbody tr[data-id]');
  }

  row(id: number) {
    return this.table().find(`tbody tr[data-id="${id}"]`);
  }

  name(id: number) {
    return this.row(id).find('.category-name');
  }

  parent(id: number) {
    return this.row(id).find('.category-parent');
  }

  editButton(id: number) {
    return this.row(id).find('.btn-edit');
  }

  deleteButton(id: number) {
    return this.row(id).find('.btn-delete');
  }

  summary() {
    return this.byTestId('list-summary');
  }

  emptyMessage() {
    return this.byTestId('categories-empty');
  }

  private table() {
    return this.byTestId('categories-table');
  }
}
