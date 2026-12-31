import { BasePage } from './BasePage';

export class MyPurchasesPage extends BasePage {
  protected readonly path = '/client/purchases';

  purchaseRow(plantName: string) {
    return this.byTestId('purchases-table').contains('tbody tr', plantName);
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
}
