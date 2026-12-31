import { DataTable, Given, Then, When } from '@badeball/cypress-cucumber-preprocessor';
import { createSale } from '../../data/factories';
import { uniquePlantName } from '../../data/unique';
import { ConfirmDialog, PlantsPage } from '../../pages';
import { M4World } from './context';

const plantsPage = new PlantsPage();
const confirmDialog = new ConfirmDialog();

Given('the admin has already sold {int} of {string}', function (this: M4World, quantity: number, alias: string) {
  createSale(this.adminToken, this.plants[alias].id, quantity);
});

When('the admin filters the plant list by the category {string}', function (this: M4World, alias: string) {
  plantsPage.open().filterByCategory(this.categories[alias].name);
});

When('the admin filters the plant list by all of {string}', function (this: M4World, alias: string) {
  plantsPage.open().filterByCategory(`All ${this.categories[alias].name}`);
});

When('the admin finds {string} in the plant list', function (this: M4World, alias: string) {
  plantsPage.open().searchFor(this.plants[alias].name);
});

When('the admin searches the plant list for a name that no plant has', function () {
  plantsPage.open().searchFor(uniquePlantName('No such plant'));
});

When('the admin deletes {string} from the plant list and confirms', function (this: M4World, alias: string) {
  const { name } = this.plants[alias];
  plantsPage.open().searchFor(name).deletePlant(name);
  confirmDialog.confirm();
});

Then('the plant list shows exactly these plants, in order:', function (this: M4World, table: DataTable) {
  const expected = table.raw().map(([alias]) => this.plants[alias].name);
  plantsPage.plantNames().should(($names) => {
    expect([...$names].map((cell) => cell.textContent), 'plant names').to.deep.eq(expected);
  });
});

Then('the plant list shows {string} with quantity {int} and a "Low" badge', function (this: M4World, alias: string, quantity: number) {
  const { name } = this.plants[alias];
  plantsPage.quantity(name).should('have.text', String(quantity));
  plantsPage.lowBadge(name).should('be.visible').and('have.text', 'Low');
});

Then('the plant list shows {string} with quantity {int} and no "Low" badge', function (this: M4World, alias: string, quantity: number) {
  const { name } = this.plants[alias];
  plantsPage.quantity(name).should('have.text', String(quantity));
  plantsPage.lowBadge(name).should('not.exist');
});

Then('the plant list is empty with the message {string}', function (message: string) {
  plantsPage.emptyMessage().should('be.visible').and('have.text', message);
  plantsPage.plantNames().should('not.exist');
});

Then('the plant list page shows the success message {string}', function (message: string) {
  cy.location('pathname').should('eq', '/admin/plants');
  plantsPage.alertMessage().should('be.visible').and('have.class', 'alert-success').and('have.text', message);
});

Then('the plant list page shows the error message {string}', function (message: string) {
  plantsPage.alertMessage().should('be.visible').and('have.class', 'alert-danger').and('have.text', message);
});

Then('{string} is no longer in the plant list', function (this: M4World, alias: string) {
  plantsPage.open().searchFor(this.plants[alias].name);
  plantsPage.emptyMessage().should('be.visible');
});

Then('{string} is still in the plant list', function (this: M4World, alias: string) {
  const { name } = this.plants[alias];
  plantsPage.open().searchFor(name);
  plantsPage.row(name).should('be.visible');
});
