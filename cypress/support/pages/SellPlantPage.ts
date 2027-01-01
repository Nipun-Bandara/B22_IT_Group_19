import { BasePage } from './BasePage';

export type SellPlantField = 'Plant' | 'Quantity';

const ERROR_TEST_IDS: Record<SellPlantField, string> = {
  Plant: 'sell-plant-error',
  Quantity: 'sell-quantity-error',
};

export class SellPlantPage extends BasePage {
  protected readonly path = '/admin/sales/new';

  choosePlant(plantId: number): this {
    this.byTestId('sell-plant-select').select(String(plantId));
    return this;
  }

  // cy.type() does not accept an empty string.
  enterQuantity(quantity: string): this {
    this.byTestId('sell-quantity').clear();
    if (quantity) this.byTestId('sell-quantity').type(quantity);
    return this;
  }

  sell(): void {
    this.byTestId('sell-submit').click();
  }

  plantOptions() {
    return this.byTestId('sell-plant-select').find('option');
  }

  fieldError(field: SellPlantField) {
    return this.byTestId(ERROR_TEST_IDS[field]);
  }
}
