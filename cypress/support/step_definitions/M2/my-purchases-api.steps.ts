import { DataTable, Then, When } from '@badeball/cypress-cucumber-preprocessor';
import { Page, Purchase, PurchaseApi } from '../../api';
import { M2World, plantName } from './context';

function listedPurchases(world: M2World) {
  return (world.response.body.data as Page<Purchase>).content.map(({ plantName, quantity, unitPrice, totalPrice }) => ({
    plantName,
    quantity,
    unitPrice,
    totalPrice,
  }));
}

When('the client requests My Purchases', function (this: M2World) {
  PurchaseApi.list(this.clientToken).then((response) => {
    this.response = response;
  });
});

When('the client requests My Purchases sorted by {string} in {string} order', function (this: M2World, sortBy: string, sortDir: string) {
  PurchaseApi.list(this.clientToken, { sortBy, sortDir }).then((response) => {
    this.response = response;
  });
});

When('My Purchases is requested with the admin token', function (this: M2World) {
  PurchaseApi.list(this.adminToken).then((response) => {
    this.response = response;
  });
});

Then('the response lists exactly these purchases, in order:', function (this: M2World, table: DataTable) {
  const expected = table.hashes().map((row) => ({
    plantName: plantName(this, row.plant),
    quantity: Number(row.quantity),
    unitPrice: Number(row['unit price']),
    totalPrice: Number(row['total price']),
  }));
  expect(listedPurchases(this), 'purchases').to.deep.eq(expected);
  (this.response.body.data as Page<Purchase>).content.forEach(({ purchaseDate }) => {
    expect(purchaseDate, 'purchase date').to.match(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/);
  });
});

Then(
  'the response includes the purchase of {int} {string} at {float} each and {float} in total',
  function (this: M2World, quantity: number, alias: string, unitPrice: number, totalPrice: number) {
    const name = plantName(this, alias);
    const found = listedPurchases(this).filter((purchase) => purchase.plantName === name);
    expect(found, `purchases of ${alias}`).to.deep.eq([{ plantName: name, quantity, unitPrice, totalPrice }]);
  },
);
