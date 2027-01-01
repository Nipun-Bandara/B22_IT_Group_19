import { DataTable, Given, Then, When } from '@badeball/cypress-cucumber-preprocessor';
import { Page, PlantApi, Purchase, PurchaseApi, Sale, SaleApi } from '../../api';
import { createSale } from '../../data/factories';
import { M5World, nameTag } from './context';

const ISO_UTC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;

function sendSale(world: M5World, token: string, plantId: unknown, quantity: unknown): void {
  SaleApi.create(token, plantId, quantity).then((response) => {
    world.response = response;
  });
}

function requestSales(world: M5World, token: string, query?: Record<string, string>): void {
  SaleApi.list(token, query).then((response) => {
    world.response = response;
  });
}

function expectSale(sale: Sale, expected: Partial<Sale>): void {
  expect(sale, 'sale').to.deep.include(expected);
  expect(sale.soldDate, 'soldDate in UTC').to.match(ISO_UTC);
}

Given('an admin sale of {int} {string} that has since been deleted', function (this: M5World, quantity: number, alias: string) {
  createSale(this.adminToken, this.plants[alias].id, quantity).then((sale) => {
    this.sales[alias] = sale;
    SaleApi.remove(this.adminToken, sale.id).its('status').should('eq', 200);
  });
});

// The quantity is a JSON value, so a row can send a whole number (2) or a decimal (1.5).
When('the admin sends a sale of {word} of {string}', function (this: M5World, quantity: string, alias: string) {
  sendSale(this, this.adminToken, this.plants[alias].id, JSON.parse(quantity));
});

When('the admin sends a sale of {int} of the plant that no longer exists', function (this: M5World, quantity: number) {
  sendSale(this, this.adminToken, this.missingPlantId, quantity);
});

When('the admin sends a sale without a plant or a quantity', function (this: M5World) {
  sendSale(this, this.adminToken, undefined, undefined);
});

When('a sale of {int} of {string} is sent with the client token', function (this: M5World, quantity: number, alias: string) {
  sendSale(this, this.clientToken, this.plants[alias].id, quantity);
});

When('the sales list is requested without a token', function (this: M5World) {
  requestSales(this, '');
});

When("the admin requests this scenario's sales with customer type {string}", function (this: M5World, customerType: string) {
  requestSales(this, this.adminToken, { search: nameTag(this), customerType });
});

When('the admin requests the sales from {string} to {string}', function (this: M5World, soldFrom: string, soldTo: string) {
  requestSales(this, this.adminToken, { soldFrom, soldTo });
});

When('the admin requests the in-stock plants', function (this: M5World) {
  PlantApi.inStock(this.adminToken).then((response) => {
    this.response = response;
  });
});

When('the admin sends a delete request for the sale of {string}', function (this: M5World, alias: string) {
  SaleApi.list(this.adminToken, { search: this.plants[alias].name }).then((list) => {
    expect(list.body.data!.totalElements, `sales of ${alias}`).to.eq(1);
    SaleApi.remove(this.adminToken, list.body.data!.content[0].id).then((response) => {
      this.response = response;
    });
  });
});

When('the admin sends a delete request for the sale of {string} again', function (this: M5World, alias: string) {
  SaleApi.remove(this.adminToken, this.sales[alias].id).then((response) => {
    this.response = response;
  });
});

Then(
  'the response holds an admin sale of {int} {string} at {float} each and {float} in total',
  function (this: M5World, quantity: number, alias: string, unitPrice: number, totalPrice: number) {
    const { id: plantId, name: plantName } = this.plants[alias];
    expectSale(this.response.body.data, { plantId, plantName, quantity, unitPrice, totalPrice, customer: 'Admin', customerType: 'ADMIN' });
  },
);

Then(
  'the response lists only the sale of {int} {string} to {string} for {float}',
  function (this: M5World, quantity: number, alias: string, client: string, totalPrice: number) {
    const page = this.response.body.data as Page<Sale>;
    expect(page.totalElements, 'totalElements').to.eq(1);
    expectSale(page.content[0], {
      plantName: this.plants[alias].name,
      quantity,
      totalPrice,
      customer: this.clients[client].username,
      customerType: 'CLIENT',
    });
  },
);

Then("the in-stock list holds exactly these of this scenario's plants, in order:", function (this: M5World, table: DataTable) {
  const expected = table.hashes().map((row) => `${this.plants[row.plant].name} (Stock: ${row.stock})`);
  const labels = (this.response.body.data as Array<{ label: string }>).map((plant) => plant.label);
  expect(labels.filter((label) => label.includes(nameTag(this))), 'in-stock labels').to.deep.eq(expected);
});

Then('{string} is not in the in-stock list', function (this: M5World, alias: string) {
  PlantApi.inStock(this.adminToken).then((response) => {
    expect(response.status, 'in-stock status').to.eq(200);
    expect(response.body.data!.map((plant) => plant.id), 'in-stock plant ids').not.to.include(this.plants[alias].id);
  });
});

Then('{int} sale(s) of {string} is/are recorded', function (this: M5World, count: number, alias: string) {
  SaleApi.list(this.adminToken, { search: this.plants[alias].name }).then((response) => {
    expect(response.status, 'list sales').to.eq(200);
    expect(response.body.data!.totalElements, `sales of ${alias}`).to.eq(count);
  });
});

Then('My Purchases of the client is empty', function (this: M5World) {
  PurchaseApi.list(this.clientToken).then((response) => {
    expect(response.status, 'list purchases').to.eq(200);
    const page = response.body.data as Page<Purchase>;
    expect(page.totalElements, 'totalElements').to.eq(0);
  });
});
