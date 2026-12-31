import { BasePage } from './BasePage';

export class PlantDetailsPage extends BasePage {
  protected readonly path = '/client/plants';

  openFor(plantId: number): this {
    cy.visit(`${this.path}/${plantId}`);
    return this;
  }

  details() {
    return this.byTestId('plant-details');
  }

  plantName() {
    return this.byTestId('plant-name');
  }

  category() {
    return this.byTestId('plant-category');
  }

  price() {
    return this.byTestId('plant-price');
  }

  stockBadge() {
    return this.byTestId('stock-badge');
  }

  buyButton() {
    return this.byTestId('buy-button');
  }

  notFoundTitle() {
    return this.byTestId('not-found-message');
  }

  notFoundText() {
    return this.byTestId('plant-not-found').find('p');
  }
}
