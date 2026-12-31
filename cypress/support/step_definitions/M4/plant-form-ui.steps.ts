import { DataTable, Given, Then, When } from '@badeball/cypress-cucumber-preprocessor';
import { PlantApi } from '../../api';
import { uniquePlantName, uniqueSuffix } from '../../data/unique';
import { PlantFormField, PlantFormPage, PlantsPage } from '../../pages';
import { M4World } from './context';

const plantsPage = new PlantsPage();
const plantFormPage = new PlantFormPage();

// 3 characters are too few to be unique by chance, so check that the name is free first.
function findFreeShortName(token: string): Cypress.Chainable<string> {
  const name = uniqueSuffix(3);
  return PlantApi.list(token, { search: name }).then((response) => {
    expect(response.status, 'search plants').to.eq(200);
    return response.body.data!.totalElements === 0 ? cy.wrap(name) : findFreeShortName(token);
  });
}

Given('the admin is on the Add Plant page', function () {
  plantFormPage.open();
});

Given('the admin goes from the plant list to the Add Plant page', function () {
  plantsPage.open().goToAddPlant();
});

Given('the plant {string} has been deleted', function (this: M4World, alias: string) {
  PlantApi.remove(this.adminToken, this.plants[alias].id).its('status').should('eq', 200);
});

When(
  'the admin saves a new plant {string} in {string} with price {string} and quantity {string}',
  function (this: M4World, base: string, categoryAlias: string, price: string, quantity: string) {
    this.newPlantName = uniquePlantName(base);
    plantFormPage.fill({ name: this.newPlantName, category: this.categories[categoryAlias].name, price, quantity }).save();
  },
);

When(
  'the admin saves a new plant with a 3-character name in {string} with price {string} and quantity {string}',
  function (this: M4World, categoryAlias: string, price: string, quantity: string) {
    findFreeShortName(this.adminToken).then((name) => {
      this.newPlantName = name;
      plantFormPage.fill({ name, category: this.categories[categoryAlias].name, price, quantity }).save();
    });
  },
);

When(
  'the admin tries to save a plant named {string} in {string} with price {string} and quantity {string}',
  function (this: M4World, name: string, categoryAlias: string, price: string, quantity: string) {
    plantFormPage.fill({ name, category: this.categories[categoryAlias].name, price, quantity }).save();
  },
);

When(
  'the admin tries to save a plant in {string} with the name of {string} in lower case',
  function (this: M4World, categoryAlias: string, plantAlias: string) {
    const name = this.plants[plantAlias].name.toLowerCase();
    plantFormPage.fill({ name, category: this.categories[categoryAlias].name, price: '15', quantity: '3' }).save();
  },
);

When('the admin changes the quantity of {string} to {int} on the Edit Plant page', function (this: M4World, alias: string, quantity: number) {
  const { name } = this.plants[alias];
  plantsPage.open().searchFor(name).editPlant(name);
  plantFormPage.changeQuantity(String(quantity)).save();
});

When('the admin opens the Edit Plant page of {string}', function (this: M4World, alias: string) {
  plantFormPage.openForEdit(this.plants[alias].id);
});

Then('the new plant is in the plant list with price {string} and quantity {string}', function (this: M4World, price: string, quantity: string) {
  plantsPage.searchFor(this.newPlantName);
  plantsPage.price(this.newPlantName).should('have.text', price);
  plantsPage.quantity(this.newPlantName).should('have.text', quantity);
});

Then('the message {string} is shown below {string}', function (message: string, field: PlantFormField) {
  plantFormPage.fieldError(field).should('be.visible').and('have.text', message);
});

Then('no plant is saved in {string}', function (this: M4World, categoryAlias: string) {
  PlantApi.list(this.adminToken, { categoryId: this.categories[categoryAlias].id }).then((response) => {
    expect(response.status, 'list plants').to.eq(200);
    expect(response.body.data!.content, 'plants in the category').to.deep.eq([]);
  });
});

Then('the Category dropdown lists these sub-categories under their main category:', function (this: M4World, table: DataTable) {
  table.hashes().forEach((row) => {
    const expected = row['sub-categories'].split(', ').map((alias) => this.categories[alias].name);
    plantFormPage
      .categoryGroup(this.categories[row['main category']].name)
      .find('option')
      .should(($options) => {
        expect([...$options].map((option) => option.textContent), `options under ${row['main category']}`).to.have.members(expected);
      });
  });
});

Then('{string} and {string} are not options in the Category dropdown', function (this: M4World, firstAlias: string, secondAlias: string) {
  plantFormPage.categoryOptions().should(($options) => {
    const names = [...$options].map((option) => option.textContent);
    expect(names, 'dropdown options').not.to.include(this.categories[firstAlias].name);
    expect(names, 'dropdown options').not.to.include(this.categories[secondAlias].name);
  });
});

Then('the page shows {string} instead of the plant form', function (message: string) {
  plantFormPage.notFoundMessage().should('be.visible').and('have.text', message);
  plantFormPage.form().should('not.be.visible');
});
