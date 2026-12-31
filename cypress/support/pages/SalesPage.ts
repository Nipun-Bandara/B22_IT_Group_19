import { BasePage } from './BasePage';

export class SalesPage extends BasePage {
  protected readonly path = '/admin/sales';

  searchFor(text: string): this {
    this.byTestId('sale-search').clear().type(text);
    this.byTestId('sale-search-button').click();
    return this;
  }

  saleRows() {
    return this.byTestId('sales-table').find('tbody tr');
  }

  saleRow(plantName: string) {
    return this.byTestId('sales-table').contains('tbody tr', plantName);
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

  customerOf(plantName: string) {
    return this.saleRow(plantName).find('.sale-customer');
  }
}
