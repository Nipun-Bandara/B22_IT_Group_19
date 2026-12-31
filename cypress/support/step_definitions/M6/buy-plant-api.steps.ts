import { Given, Then, When } from '@badeball/cypress-cucumber-preprocessor';
import { BuyInfo, Plant, PlantApi, Purchase, PurchaseApi, SaleApi } from '../../api';
import { createPlant } from '../../data/factories';
import { uniquePlantName } from '../../data/unique';
import { M6World } from './context';

Given('a plant id that no longer exists in {string}', function (this: M6World, categoryAlias: string) {
  createPlant(this.adminToken, { name: uniquePlantName('Removed'), categoryId: this.categories[categoryAlias].id, price: 1, quantity: 1 }).then(
    (plant) => {
      PlantApi.remove(this.adminToken, plant.id).its('status').should('eq', 200);
      this.missingPlantId = plant.id;
    },
  );
});

When('a guest requests the Buy Plant data of {string}', function (this: M6World, alias: string) {
  PurchaseApi.buyInfo(undefined, this.plants[alias].id).then((response) => {
    this.response = response;
  });
});

When('the client buys {int} of {string}', function (this: M6World, quantity: number, alias: string) {
  PurchaseApi.buy(this.clientToken, this.plants[alias].id, quantity).then((response) => {
    this.response = response;
    if (response.status === 201) this.purchaseId = (response.body.data as Purchase).id;
  });
});

When('the client buys {int} of the plant that no longer exists', function (this: M6World, quantity: number) {
  PurchaseApi.buy(this.clientToken, this.missingPlantId, quantity).then((response) => {
    this.response = response;
  });
});

When('the admin tries to buy {int} of {string} with the admin token', function (this: M6World, quantity: number, alias: string) {
  PurchaseApi.buy(this.adminToken, this.plants[alias].id, quantity).then((response) => {
    this.response = response;
  });
});

When('the admin sets the quantity of {string} to {int}', function (this: M6World, alias: string, quantity: number) {
  const plant = this.plants[alias];
  PlantApi.update(this.adminToken, plant.id, { name: plant.name, categoryId: plant.categoryId, price: plant.price, quantity })
    .its('status')
    .should('eq', 200);
});

When("the admin deletes the client's purchase", function (this: M6World) {
  SaleApi.remove(this.adminToken, this.purchaseId).its('status').should('eq', 200);
});

Then(
  'the purchase is recorded as {int} of {string} at {float} each and {float} in total',
  function (this: M6World, quantity: number, alias: string, unitPrice: number, totalPrice: number) {
    const purchase = this.response.body.data as Purchase;
    expect(purchase.plantName, 'plantName').to.eq(this.plants[alias].name);
    expect(purchase.quantity, 'quantity').to.eq(quantity);
    expect(purchase.unitPrice, 'unitPrice').to.eq(unitPrice);
    expect(purchase.totalPrice, 'totalPrice').to.eq(totalPrice);
  },
);

Then('the Buy Plant data shows {int} of {string} available', function (this: M6World, stock: number, alias: string) {
  PurchaseApi.buyInfo(this.clientToken, this.plants[alias].id).then((response) => {
    expect(response.status, 'buy-info status').to.eq(200);
    expect((response.body.data as BuyInfo).availableStock, 'availableStock').to.eq(stock);
  });
});

Then('the Buy Plant data shows a stock of 0 or more for {string} and it is not out of stock', function (this: M6World, alias: string) {
  PurchaseApi.buyInfo(this.clientToken, this.plants[alias].id).then((response) => {
    expect(response.status, 'buy-info status').to.eq(200);
    const info = response.body.data as BuyInfo;
    expect(info.availableStock, 'availableStock').to.be.at.least(0);
    expect(info.outOfStock, 'outOfStock').to.eq(false);
  });
});

Then('the stock of {string} is {int}', function (this: M6World, alias: string, quantity: number) {
  PlantApi.get(this.adminToken, this.plants[alias].id).then((response) => {
    expect((response.body.data as Plant).quantity, 'quantity').to.eq(quantity);
  });
});
