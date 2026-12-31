import { DataTable, Given, Then, When } from '@badeball/cypress-cucumber-preprocessor';
import { SalesPage, SellPlantField, SellPlantPage } from '../../pages';
import { COLOURS, M5World, nameTag } from './context';

const salesPage = new SalesPage();
const sellPlantPage = new SellPlantPage();

Given('the admin is on the Sell Plant page', function () {
  sellPlantPage.open();
});

When('the admin goes from the Sales page to the Sell Plant page', function () {
  salesPage.open().goToSellPlant();
});

When('the admin sells {string} of {string}', function (this: M5World, quantity: string, alias: string) {
  sellPlantPage.choosePlant(this.plants[alias].id).enterQuantity(quantity).sell();
});

When('the admin tries to sell {string} without choosing a plant', function (quantity: string) {
  cy.intercept('POST', '/api/admin/sales').as('saleRequest');
  sellPlantPage.enterQuantity(quantity).sell();
});

Then("the Plant dropdown offers exactly these of this scenario's plants, in order:", function (this: M5World, table: DataTable) {
  const expected = table.hashes().map((row) => `${this.plants[row.plant].name} (Stock: ${row.stock})`);
  sellPlantPage.plantOptions().should(($options) => {
    const labels = [...$options].map((option) => option.textContent ?? '');
    expect(labels.filter((label) => label.includes(nameTag(this))), 'plant options').to.deep.eq(expected);
  });
});

Then('the admin is on the Sell Plant page at {string}', function (path: string) {
  cy.location('pathname').should('eq', path);
  sellPlantPage.heading().should('have.text', 'Sell Plant');
});

Then('the sale is refused with {string} in red below {string}', function (message: string, field: SellPlantField) {
  sellPlantPage.fieldError(field).should('be.visible').and('have.text', message).and('have.css', 'color', COLOURS.red);
  cy.location('pathname').should('eq', '/admin/sales/new');
});

Then('no sale is sent to the server', function () {
  cy.get('@saleRequest.all').should('have.length', 0);
});
