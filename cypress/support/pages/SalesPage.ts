import { BasePage } from './BasePage';

export interface SaleRow {
  plant: string;
  quantity: string;
  total: string;
  customer: string;
}

export interface SaleFilters {
  search?: string;
  soldFrom?: string;
  soldTo?: string;
}

export class SalesPage extends BasePage {
  protected readonly path = '/admin/sales';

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
    return this.applyFilters({ search: text });
  }

  applyFilters({ search, soldFrom, soldTo }: SaleFilters): this {
    this.waitUntilLoaded();
    if (search) this.byTestId('sale-search').clear().type(search);
    if (soldFrom) this.byTestId('sale-sold-from').type(soldFrom);
    if (soldTo) this.byTestId('sale-sold-to').type(soldTo);
    this.byTestId('sale-search-button').click();
    return this;
  }

  filterByCustomerType(label: string): this {
    this.byTestId('sale-customer-type').select(label);
    return this;
  }

  sortBy(column: string): this {
    this.table().contains('th', column).find('button').click();
    return this;
  }

  goToSellPlant(): void {
    this.sellPlantButton().click();
  }

  // The dialog ignores Delete and Cancel clicks until its opening animation ends, which is when it takes the focus.
  deleteSale(plantName: string): void {
    this.deleteButton(plantName).click();
    this.byTestId('confirm-dialog').should('have.focus');
  }

  columnHeaders() {
    return this.table().find('thead th');
  }

  saleRows() {
    return this.table().find('tbody tr');
  }

  readSales($rows: JQuery<HTMLElement>): SaleRow[] {
    const text = (row: HTMLElement, selector: string) => row.querySelector(selector)?.textContent ?? '';
    return [...$rows].map((row) => ({
      plant: text(row, '.sale-plant'),
      quantity: text(row, '.sale-quantity'),
      total: text(row, '.sale-total'),
      customer: text(row, '.sale-customer'),
    }));
  }

  saleRow(plantName: string) {
    return this.table().contains('tbody tr', plantName);
  }

  plantOf(plantName: string) {
    return this.saleRow(plantName).find('.sale-plant');
  }

  quantityOf(plantName: string) {
    return this.saleRow(plantName).find('.sale-quantity');
  }

  totalOf(plantName: string) {
    return this.saleRow(plantName).find('.sale-total');
  }

  soldDateOf(plantName: string) {
    return this.saleRow(plantName).find('.sale-date');
  }

  customerOf(plantName: string) {
    return this.saleRow(plantName).find('.sale-customer');
  }

  deleteButton(plantName: string) {
    return this.saleRow(plantName).find('.btn-delete');
  }

  sellPlantButton() {
    return this.byTestId('sell-plant');
  }

  selectedCustomerType() {
    return this.byTestId('sale-customer-type').find('option:selected');
  }

  soldToError() {
    return this.byTestId('sale-sold-to-error');
  }

  emptyMessage() {
    return this.byTestId('sales-empty');
  }

  activeMenuItem() {
    return cy.get('#admin-menu [aria-current="page"]');
  }

  private table() {
    return this.byTestId('sales-table');
  }
}
