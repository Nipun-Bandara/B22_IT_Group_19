import { BasePage } from './BasePage';

export class BuyPlantPage extends BasePage {
  protected readonly path = '/client/plants';

  openFor(plantId: number): this {
    cy.visit(`${this.path}/${plantId}/buy`);
    return this;
  }

  enterQuantity(quantity: string): this {
    this.byTestId('buy-quantity').clear().type(quantity);
    return this;
  }

  confirmPurchase(): void {
    this.byTestId('confirm-purchase').click();
  }

  card() {
    return this.byTestId('buy-card');
  }

  plantName() {
    return this.byTestId('buy-plant-name');
  }

  unitPrice() {
    return this.byTestId('buy-unit-price');
  }

  availableStock() {
    return this.byTestId('buy-available-stock');
  }

  quantity() {
    return this.byTestId('buy-quantity');
  }

  quantityError() {
    return this.byTestId('buy-quantity-error');
  }

  totalPrice() {
    return this.byTestId('buy-total-price');
  }

  outOfStockBanner() {
    return this.card().find('[data-testid="out-of-stock-message"]');
  }

  confirmButton() {
    return this.byTestId('confirm-purchase');
  }
}
