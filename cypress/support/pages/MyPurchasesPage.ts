import { BasePage } from './BasePage';

export interface PurchaseRow {
  plant: string;
  quantity: string;
  unitPrice: string;
  total: string;
}

export class MyPurchasesPage extends BasePage {
  protected readonly path = '/client/purchases';

  openFromHeader(): this {
    this.byTestId('header-my-purchases').click();
    return this;
  }

  columnHeaders() {
    return this.table().find('thead th');
  }

  purchaseRows() {
    return this.table().find('tbody tr:has(.purchase-plant)');
  }

  readPurchases($rows: JQuery<HTMLElement>): PurchaseRow[] {
    const text = (row: HTMLElement, selector: string) => row.querySelector(selector)?.textContent ?? '';
    return [...$rows].map((row) => ({
      plant: text(row, '.purchase-plant'),
      quantity: text(row, '.purchase-quantity'),
      unitPrice: text(row, '.purchase-unit-price'),
      total: text(row, '.purchase-total'),
    }));
  }

  purchaseRow(plantName: string) {
    return this.table().contains('tbody tr', plantName);
  }

  quantityOf(plantName: string) {
    return this.purchaseRow(plantName).find('.purchase-quantity');
  }

  unitPriceOf(plantName: string) {
    return this.purchaseRow(plantName).find('.purchase-unit-price');
  }

  totalOf(plantName: string) {
    return this.purchaseRow(plantName).find('.purchase-total');
  }

  purchaseDates() {
    return this.table().find('.purchase-date');
  }

  rowActions() {
    return this.purchaseRows().find('button');
  }

  emptyMessage() {
    return this.byTestId('purchases-empty');
  }

  table() {
    return this.byTestId('purchases-table');
  }
}
