import { Then, When } from '@badeball/cypress-cucumber-preprocessor';
import { CatalogApi, CatalogPlant } from '../../api';
import { M6World } from './context';

When('a guest opens the details of {string}', function (this: M6World, alias: string) {
  CatalogApi.get(this.plants[alias].id).then((response) => {
    this.response = response;
  });
});

Then('the stock status is {string} with the label {string}', function (this: M6World, status: string, label: string) {
  const plant = this.response.body.data as CatalogPlant;
  expect(plant.stockStatus, 'stockStatus').to.eq(status);
  expect(plant.stockLabel, 'stockLabel').to.eq(label);
});

Then('the exact quantity shown is {string}', function (this: M6World, quantity: string) {
  const expected = quantity === 'hidden' ? null : Number(quantity);
  expect((this.response.body.data as CatalogPlant).availableQuantity, 'availableQuantity').to.eq(expected);
});

Then('the plant {word} be bought', function (this: M6World, can: string) {
  expect((this.response.body.data as CatalogPlant).canBuy, 'canBuy').to.eq(can === 'can');
});
