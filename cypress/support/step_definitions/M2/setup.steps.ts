import { DataTable, Given, When } from '@badeball/cypress-cucumber-preprocessor';
import { AuthApi, PlantApi, PurchaseApi, SaleApi, UserApi } from '../../api';
import { createMainCategory, createPlant, createSale, createSubCategory, registerClient } from '../../data/factories';
import { uniquePlantName } from '../../data/unique';
import { M2World, nameTag } from './context';

function createCategoryForPlants(token: string) {
  return createMainCategory(token).then((main) => createSubCategory(token, main.id));
}

Given('these registered clients, named with a tag unique to this scenario:', function (this: M2World, table: DataTable) {
  table.raw().flat().forEach((alias) => {
    registerClient(`${nameTag(this)}_${alias}`).then((account) => {
      this.clients[alias] = account;
    });
  });
});

Given('the client {string} has been deactivated', function (this: M2World, alias: string) {
  AuthApi.adminToken()
    .then((token) => UserApi.deactivate(token, this.clients[alias].user.id))
    .then((response) => {
      expect(response.status, `deactivate ${alias}`).to.eq(200);
    });
});

Given('these plants for sale:', function (this: M2World, table: DataTable) {
  AuthApi.adminToken().then((token) => {
    createCategoryForPlants(token).then((category) => {
      table.hashes().forEach(({ name, price, quantity }) => {
        createPlant(token, {
          name: uniquePlantName(name),
          categoryId: category.id,
          price: Number(price),
          quantity: Number(quantity),
        }).then((plant) => {
          this.plants[name] = plant;
        });
      });
    });
  });
});

When('the admin adds a plant with price {float} and quantity {int}', function (this: M2World, price: number, quantity: number) {
  createCategoryForPlants(this.adminToken).then((category) => {
    createPlant(this.adminToken, { categoryId: category.id, price, quantity });
  });
});

When('these purchases are made, one after another:', function (this: M2World, table: DataTable) {
  table.hashes().forEach(({ client, quantity, plant }) => {
    const { username, password } = this.clients[client];
    AuthApi.clientToken(username, password)
      .then((token) => PurchaseApi.buy(token, this.plants[plant].id, Number(quantity)))
      .then((response) => {
        expect(response.status, `${client} buys ${quantity} ${plant}`).to.eq(201);
        this.purchases[plant] = response.body.data!;
      });
  });
});

When('the admin makes a sale of {int} {string}', function (this: M2World, quantity: number, alias: string) {
  createSale(this.adminToken, this.plants[alias].id, quantity);
});

When('the admin changes the price of {string} to {float}', function (this: M2World, alias: string, price: number) {
  const { id, name, categoryId, quantity } = this.plants[alias];
  AuthApi.adminToken()
    .then((token) => PlantApi.update(token, id, { name, categoryId, price, quantity }))
    .then((response) => {
      expect(response.status, `change the price of ${alias}`).to.eq(200);
      expect(response.body.message, 'message').to.eq('Plant updated successfully');
      expect(response.body.data!.price, 'new price').to.eq(price);
    });
});

When('the admin deletes the purchase of {string}', function (this: M2World, alias: string) {
  AuthApi.adminToken()
    .then((token) => SaleApi.remove(token, this.purchases[alias].id))
    .then((response) => {
      expect(response.status, `delete the purchase of ${alias}`).to.eq(200);
      expect(response.body.message, 'message').to.eq('Sale deleted successfully');
    });
});
