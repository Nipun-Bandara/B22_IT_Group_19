import { DataTable, Given } from '@badeball/cypress-cucumber-preprocessor';
import { AuthApi } from '../../api';
import { createMainCategory, createPlant, createSubCategory } from '../../data/factories';
import { uniquePlantName } from '../../data/unique';
import { World } from '../../world';

function withAdminToken(world: World): Cypress.Chainable<string> {
  if (world.adminToken) return cy.wrap(world.adminToken, { log: false });
  return AuthApi.adminToken().then((token) => {
    world.adminToken = token;
    return token;
  });
}

Given('a main category {string}', function (this: World, alias: string) {
  withAdminToken(this)
    .then((token) => createMainCategory(token, alias))
    .then((category) => {
      this.categories[alias] = category;
    });
});

Given('a sub-category {string} under {string}', function (this: World, alias: string, parentAlias: string) {
  const parent = this.categories[parentAlias];
  withAdminToken(this)
    .then((token) => createSubCategory(token, parent.id, alias))
    .then((category) => {
      this.categories[alias] = category;
    });
});

Given(
  'a plant {string} in {string} with price {float} and quantity {int}',
  function (this: World, alias: string, categoryAlias: string, price: number, quantity: number) {
    const category = this.categories[categoryAlias];
    withAdminToken(this)
      .then((token) => createPlant(token, { name: uniquePlantName(alias), categoryId: category.id, price, quantity }))
      .then((plant) => {
        this.plants[alias] = plant;
      });
  },
);

Given('these plants in {string}:', function (this: World, categoryAlias: string, table: DataTable) {
  const category = this.categories[categoryAlias];
  withAdminToken(this).then((token) => {
    table.hashes().forEach((row) => {
      createPlant(token, {
        name: uniquePlantName(row.name),
        categoryId: category.id,
        price: Number(row.price),
        quantity: Number(row.quantity),
      }).then((plant) => {
        this.plants[row.name] = plant;
      });
    });
  });
});
