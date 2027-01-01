import { BasePage } from './BasePage';

export class PlantsPage extends BasePage {
  protected readonly path = '/admin/plants';

  // The first list request must finish before a search or filter, or its late answer can replace the filtered rows.
  open(): this {
    super.open();
    return this.waitUntilLoaded();
  }

  waitUntilLoaded(): this {
    this.table().should('not.contain.text', 'Loading');
    return this;
  }

  searchFor(text: string): this {
    this.waitUntilLoaded();
    this.byTestId('plant-search').clear().type(text);
    this.byTestId('plant-search-button').click();
    return this;
  }

  filterByCategory(label: string): this {
    this.waitUntilLoaded();
    this.byTestId('plant-category-filter').select(label);
    return this;
  }

  goToAddPlant(): void {
    this.byTestId('add-plant').click();
  }

  editPlant(name: string): void {
    this.row(name).find('.btn-edit').click();
  }

  // The dialog ignores Delete and Cancel clicks until its opening animation ends, which is when it takes the focus.
  deletePlant(name: string): void {
    this.row(name).find('.btn-delete').click();
    this.byTestId('confirm-dialog').should('have.focus');
  }

  plantNames() {
    return this.table().find('.plant-name');
  }

  row(name: string) {
    return this.table().contains('tbody tr', name);
  }

  price(name: string) {
    return this.row(name).find('.plant-price');
  }

  quantity(name: string) {
    return this.row(name).find('.quantity-value');
  }

  lowBadge(name: string) {
    return this.row(name).find('.badge-low');
  }

  emptyMessage() {
    return this.byTestId('plants-empty');
  }

  private table() {
    return this.byTestId('plants-table');
  }
}
